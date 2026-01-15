from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
hash = pwd_context.hash("password")
print(f"Hash success: {hash}")
print(f"Verify: {pwd_context.verify('password', hash)}")
