from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.database import get_db
from app.models.tree import DecisionTree, ExecutionLog
from app.schemas.tree import ExecuteRequest, ExecuteResponse
from app.services.engine import run_tree, DecisionEngineError
import logging

logger = logging.getLogger(__name__)
router = APIRouter()

@router.post("/{tree_id}", response_model=ExecuteResponse)
async def execute_tree(tree_id: str, payload: ExecuteRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(DecisionTree).where(DecisionTree.id == tree_id))
    tree = result.scalar_one_or_none()
    if not tree:
        raise HTTPException(status_code=404, detail="Tree not found")
    if not tree.is_active:
        raise HTTPException(status_code=400, detail="Tree is not active")

    try:
        engine_result = await run_tree(tree.nodes, tree.edges, payload.variables)
        log = ExecutionLog(
            tree_id=tree_id,
            input_data=payload.variables,
            output_data=engine_result["output"],
            execution_path=engine_result["path"],
            success=True,
            duration_ms=str(round(engine_result["duration_ms"], 2)),
        )
        db.add(log)
        await db.commit()
        return ExecuteResponse(
            tree_id=tree_id,
            decision=engine_result["output"],
            execution_path=engine_result["path"],
            duration_ms=engine_result["duration_ms"],
            success=True,
        )
    except DecisionEngineError as e:
        log = ExecutionLog(
            tree_id=tree_id,
            input_data=payload.variables,
            output_data={},
            execution_path=[],
            success=False,
            error=str(e),
        )
        db.add(log)
        await db.commit()
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        logger.exception("Unexpected engine error")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{tree_id}/logs")
async def get_logs(tree_id: str, limit: int = 50, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(ExecutionLog)
        .where(ExecutionLog.tree_id == tree_id)
        .order_by(ExecutionLog.created_at.desc())
        .limit(limit)
    )
    logs = result.scalars().all()
    return [
        {
            "id": l.id,
            "input_data": l.input_data,
            "output_data": l.output_data,
            "execution_path": l.execution_path,
            "success": l.success,
            "error": l.error,
            "duration_ms": l.duration_ms,
            "created_at": l.created_at.isoformat() if l.created_at else None,
        }
        for l in logs
    ]
