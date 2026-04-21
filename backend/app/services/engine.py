import asyncio
import httpx
import math
import statistics
import re
import time
import logging
from typing import Any, Dict, List, Optional, Tuple
from simpleeval import simple_eval, EvalWithCompoundTypes

logger = logging.getLogger(__name__)

SAFE_MATH_FUNCTIONS = {
    "abs": abs, "round": round, "min": min, "max": max,
    "sum": sum, "len": len, "int": int, "float": float, "str": str,
    "sqrt": math.sqrt, "pow": math.pow, "log": math.log, "log10": math.log10,
    "log2": math.log2, "exp": math.exp, "ceil": math.ceil, "floor": math.floor,
    "sin": math.sin, "cos": math.cos, "tan": math.tan,
    "asin": math.asin, "acos": math.acos, "atan": math.atan, "atan2": math.atan2,
    "pi": math.pi, "e": math.e, "inf": math.inf,
    "mean": statistics.mean, "median": statistics.median,
    "stdev": statistics.stdev, "variance": statistics.variance,
    "mode": statistics.mode,
}

class DecisionEngineError(Exception):
    pass

class DecisionEngine:
    def __init__(self, nodes: List[Dict], edges: List[Dict]):
        self.nodes = {n["id"]: n for n in nodes}
        self.edges = edges
        self.context: Dict[str, Any] = {}
        self.execution_path: List[str] = []

    def _get_outgoing_edges(self, node_id: str, handle: Optional[str] = None) -> List[Dict]:
        return [
            e for e in self.edges
            if e["source"] == node_id and (handle is None or e.get("sourceHandle") == handle)
        ]

    def _get_start_node(self) -> Optional[Dict]:
        target_ids = {e["target"] for e in self.edges}
        for node_id, node in self.nodes.items():
            if node_id not in target_ids:
                return node
        return None

    def _evaluate_expression(self, expr: str, context: Dict[str, Any]) -> Any:
        try:
            evaluator = EvalWithCompoundTypes(
                functions=SAFE_MATH_FUNCTIONS,
                names=context
            )
            return evaluator.eval(expr)
        except Exception as e:
            raise DecisionEngineError(f"Expression error '{expr}': {e}")

    def _resolve_template(self, template: Any, context: Dict[str, Any]) -> Any:
        if isinstance(template, str):
            def replace_var(match):
                key = match.group(1).strip()
                try:
                    return str(self._evaluate_expression(key, context))
                except Exception:
                    return match.group(0)
            return re.sub(r'\{\{(.+?)\}\}', replace_var, template)
        elif isinstance(template, dict):
            return {k: self._resolve_template(v, context) for k, v in template.items()}
        elif isinstance(template, list):
            return [self._resolve_template(i, context) for i in template]
        return template

    async def _execute_node(self, node: Dict) -> Tuple[Any, Optional[str]]:
        node_type = node["data"]["type"]
        config = node["data"].get("config", {})
        node_id = node["id"]
        self.execution_path.append(node_id)

        if node_type == "input":
            return self.context, None

        elif node_type == "condition":
            expression = config.get("expression", "False")
            result = self._evaluate_expression(expression, self.context)
            handle = "true" if result else "false"
            return result, handle

        elif node_type == "formula":
            expression = config.get("expression", "0")
            result = self._evaluate_expression(expression, self.context)
            output_var = config.get("output_variable", "result")
            self.context[output_var] = result
            return result, None

        elif node_type == "transform":
            mappings = config.get("mappings", {})
            for key, expr in mappings.items():
                self.context[key] = self._evaluate_expression(expr, self.context)
            return self.context, None

        elif node_type == "api_call":
            method = config.get("method", "GET").upper()
            url = self._resolve_template(config.get("url", ""), self.context)
            headers = self._resolve_template(config.get("headers", {}), self.context)
            body = self._resolve_template(config.get("body", {}), self.context)
            timeout = config.get("timeout", 10)
            output_var = config.get("output_variable", "api_response")
            auth_type = config.get("auth_type", "none")
            auth_config = config.get("auth_config", {})

            if auth_type == "bearer":
                token = self._resolve_template(auth_config.get("token", ""), self.context)
                headers["Authorization"] = f"Bearer {token}"
            elif auth_type == "basic":
                import base64
                user = auth_config.get("username", "")
                pwd = auth_config.get("password", "")
                creds = base64.b64encode(f"{user}:{pwd}".encode()).decode()
                headers["Authorization"] = f"Basic {creds}"
            elif auth_type == "api_key":
                key_name = auth_config.get("key_name", "X-API-Key")
                key_val = self._resolve_template(auth_config.get("key_value", ""), self.context)
                headers[key_name] = key_val

            async with httpx.AsyncClient(timeout=timeout) as client:
                if method == "GET":
                    response = await client.get(url, headers=headers)
                elif method == "POST":
                    response = await client.post(url, headers=headers, json=body)
                elif method == "PUT":
                    response = await client.put(url, headers=headers, json=body)
                elif method == "DELETE":
                    response = await client.delete(url, headers=headers)
                elif method == "PATCH":
                    response = await client.patch(url, headers=headers, json=body)
                else:
                    raise DecisionEngineError(f"Unsupported HTTP method: {method}")

                try:
                    result = response.json()
                except Exception:
                    result = {"text": response.text, "status_code": response.status_code}

                self.context[output_var] = result
                self.context[f"{output_var}_status"] = response.status_code
            return result, None

        elif node_type == "output":
            template = config.get("output_template", {})
            if not template:
                template = {"result": "{{result}}", "context": self.context}
            return self._resolve_template(template, self.context), "done"

        elif node_type == "switch":
            expression = config.get("expression", "")
            result = str(self._evaluate_expression(expression, self.context))
            cases = config.get("cases", {})
            handle = cases.get(result, cases.get("default", None))
            return result, handle

        elif node_type == "loop":
            items_expr = config.get("items_expression", "[]")
            items = self._evaluate_expression(items_expr, self.context)
            item_var = config.get("item_variable", "item")
            results = []
            sub_nodes_ids = config.get("body_nodes", [])
            for item in (items if isinstance(items, list) else []):
                self.context[item_var] = item
                results.append(dict(self.context))
            output_var = config.get("output_variable", "loop_results")
            self.context[output_var] = results
            return results, None

        return None, None

    async def execute(self, input_variables: Dict[str, Any]) -> Dict[str, Any]:
        self.context = dict(input_variables)
        self.execution_path = []

        start = self._get_start_node()
        if not start:
            raise DecisionEngineError("No start node found in tree")

        current_node = start
        max_steps = 100
        steps = 0
        final_output = {}

        while current_node and steps < max_steps:
            steps += 1
            result, handle = await self._execute_node(current_node)

            if current_node["data"]["type"] == "output":
                final_output = result if isinstance(result, dict) else {"value": result}
                break

            outgoing = self._get_outgoing_edges(current_node["id"], handle)
            if not outgoing:
                outgoing = self._get_outgoing_edges(current_node["id"])
            if not outgoing:
                break

            next_node_id = outgoing[0]["target"]
            current_node = self.nodes.get(next_node_id)

        if not final_output:
            final_output = {"result": self.context.get("result"), "context": self.context}

        return {"output": final_output, "path": self.execution_path}


async def run_tree(nodes: List[Dict], edges: List[Dict], variables: Dict[str, Any]) -> Dict[str, Any]:
    start_time = time.time()
    engine = DecisionEngine(nodes, edges)
    result = await engine.execute(variables)
    duration = (time.time() - start_time) * 1000
    return {**result, "duration_ms": duration}
