from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update, delete
from typing import List
from app.core.database import get_db
from app.models.tree import DecisionTree
from app.schemas.tree import TreeCreate, TreeUpdate, TreeResponse

router = APIRouter()

@router.get("/", response_model=List[TreeResponse])
async def list_trees(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(DecisionTree).order_by(DecisionTree.created_at.desc()))
    return result.scalars().all()

@router.post("/", response_model=TreeResponse, status_code=201)
async def create_tree(payload: TreeCreate, db: AsyncSession = Depends(get_db)):
    tree = DecisionTree(**payload.model_dump())
    db.add(tree)
    await db.commit()
    await db.refresh(tree)
    return tree

@router.get("/{tree_id}", response_model=TreeResponse)
async def get_tree(tree_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(DecisionTree).where(DecisionTree.id == tree_id))
    tree = result.scalar_one_or_none()
    if not tree:
        raise HTTPException(status_code=404, detail="Tree not found")
    return tree

@router.put("/{tree_id}", response_model=TreeResponse)
async def update_tree(tree_id: str, payload: TreeUpdate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(DecisionTree).where(DecisionTree.id == tree_id))
    tree = result.scalar_one_or_none()
    if not tree:
        raise HTTPException(status_code=404, detail="Tree not found")
    update_data = payload.model_dump(exclude_unset=True)
    for k, v in update_data.items():
        setattr(tree, k, v)
    await db.commit()
    await db.refresh(tree)
    return tree

@router.delete("/{tree_id}", status_code=204)
async def delete_tree(tree_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(DecisionTree).where(DecisionTree.id == tree_id))
    tree = result.scalar_one_or_none()
    if not tree:
        raise HTTPException(status_code=404, detail="Tree not found")
    await db.delete(tree)
    await db.commit()

@router.post("/{tree_id}/duplicate", response_model=TreeResponse, status_code=201)
async def duplicate_tree(tree_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(DecisionTree).where(DecisionTree.id == tree_id))
    original = result.scalar_one_or_none()
    if not original:
        raise HTTPException(status_code=404, detail="Tree not found")
    new_tree = DecisionTree(
        name=f"{original.name} (copy)",
        description=original.description,
        nodes=original.nodes,
        edges=original.edges,
        input_schema=original.input_schema,
        output_schema=original.output_schema,
    )
    db.add(new_tree)
    await db.commit()
    await db.refresh(new_tree)
    return new_tree
