from datetime import datetime
from sqlalchemy import Column, DateTime, ForeignKey, Integer, String, Text, JSON
from sqlalchemy.orm import relationship
from app.db.base_class import Base

class AuditLog(Base):
    __tablename__ = "audit_log"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("user.id", ondelete="SET NULL"), nullable=True)
    action = Column(String(255), nullable=False)  # login, logout, create_user, delete_exam, etc.
    ip_address = Column(String(50), nullable=True)
    details = Column(JSON, nullable=True)  # Detailed dictionary describing the action
    timestamp = Column(DateTime, default=datetime.utcnow)

    # Relationships
    user = relationship("User")
