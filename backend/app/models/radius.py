from sqlalchemy import Column, Integer, String, DateTime, Text, BigInteger
from sqlalchemy.dialects.postgresql import INET
from app.models.base import Base
from datetime import datetime

# Standard FreeRADIUS Schema

class RadCheck(Base):
    __tablename__ = "radcheck"
    
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(64), nullable=False, index=True)
    attribute = Column(String(64), nullable=False)
    op = Column(String(2), nullable=False, default=":=")
    value = Column(String(253), nullable=False)

class RadReply(Base):
    __tablename__ = "radreply"
    
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(64), nullable=False, index=True)
    attribute = Column(String(64), nullable=False)
    op = Column(String(2), nullable=False, default="=")
    value = Column(String(253), nullable=False)

class RadAcct(Base):
    __tablename__ = "radacct"
    
    radacctid = Column(BigInteger, primary_key=True, index=True)
    acctsessionid = Column(String(64), nullable=False, index=True)
    acctuniqueid = Column(String(32), nullable=False, unique=True)
    username = Column(String(64), nullable=False, index=True)
    groupname = Column(String(64))
    realm = Column(String(64))
    nasipaddress = Column(INET, nullable=False, index=True)
    nasportid = Column(String(15))
    nasporttype = Column(String(32))
    acctstarttime = Column(DateTime)
    acctupdatetime = Column(DateTime)
    acctstoptime = Column(DateTime)
    acctinterval = Column(Integer)
    acctsessiontime = Column(BigInteger)
    acctauthentic = Column(String(32))
    connectinfo_start = Column(String(50))
    connectinfo_stop = Column(String(50))
    acctinputoctets = Column(BigInteger)
    acctoutputoctets = Column(BigInteger)
    calledstationid = Column(String(50))
    callingstationid = Column(String(50))
    acctterminatecause = Column(String(32))
    servicetype = Column(String(32))
    framedprotocol = Column(String(32))
    framedipaddress = Column(INET)

class Nas(Base):
    __tablename__ = "nas"
    
    id = Column(Integer, primary_key=True, index=True)
    nasname = Column(String(128), nullable=False, index=True) # IP or Hostname
    shortname = Column(String(32))
    type = Column(String(30), default="other")
    ports = Column(Integer)
    secret = Column(String(60), nullable=False)
    server = Column(String(64))
    community = Column(String(50))
    description = Column(String(200))
