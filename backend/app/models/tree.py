from sqlalchemy import Column, String, JSON, DateTime, Boolean, Text
from sqlalchemy.dialects.sqlite import TEXT
from datetime import datetime, timezone
import uuid
from app.core.database import Base

def utcnow():
    return datetime.now(timezone.utc)

class DecisionTree(Base):
    __tablename__ = "decision_trees"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    nodes = Column(JSON, nullable=False, default=list)
    edges = Column(JSON, nullable=False, default=list)
    input_schema = Column(JSON, nullable=False, default=dict)
    output_schema = Column(JSON, nullable=False, default=dict)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), default=utcnow)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)

class ExecutionLog(Base):
    __tablename__ = "execution_logs"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    tree_id = Column(String(36), nullable=False)
    input_data = Column(JSON, nullable=False)
    output_data = Column(JSON, nullable=True)
    execution_path = Column(JSON, nullable=False, default=list)
    success = Column(Boolean, default=True)
    error = Column(Text, nullable=True)
    duration_ms = Column(String(20), nullable=True)
    created_at = Column(DateTime(timezone=True), default=utcnow)
