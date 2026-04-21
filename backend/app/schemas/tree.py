from pydantic import BaseModel, Field
from typing import Any, Dict, List, Optional
from datetime import datetime

class NodeData(BaseModel):
    label: str
    type: str  # input, condition, formula, api_call, output, transform
    config: Dict[str, Any] = {}

class Node(BaseModel):
    id: str
    type: str
    position: Dict[str, float]
    data: NodeData

class Edge(BaseModel):
    id: str
    source: str
    target: str
    sourceHandle: Optional[str] = None
    targetHandle: Optional[str] = None
    label: Optional[str] = None

class TreeCreate(BaseModel):
    name: str
    description: Optional[str] = None
    nodes: List[Dict[str, Any]] = []
    edges: List[Dict[str, Any]] = []
    input_schema: Dict[str, Any] = {}
    output_schema: Dict[str, Any] = {}

class TreeUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    nodes: Optional[List[Dict[str, Any]]] = None
    edges: Optional[List[Dict[str, Any]]] = None
    input_schema: Optional[Dict[str, Any]] = None
    output_schema: Optional[Dict[str, Any]] = None
    is_active: Optional[bool] = None

class TreeResponse(BaseModel):
    id: str
    name: str
    description: Optional[str]
    nodes: List[Dict[str, Any]]
    edges: List[Dict[str, Any]]
    input_schema: Dict[str, Any]
    output_schema: Dict[str, Any]
    is_active: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class ExecuteRequest(BaseModel):
    variables: Dict[str, Any] = Field(..., description="Input variables for the decision tree")

class ExecuteResponse(BaseModel):
    tree_id: str
    decision: Dict[str, Any]
    execution_path: List[str]
    duration_ms: float
    success: bool
    error: Optional[str] = None
