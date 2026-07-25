import jwt
import time
import base64

secret_key = base64.b64decode("dGhpcy1pcy1hLXZlcnktc2VjdXJlLWtleS1mb3ItbWVyby1naGFyLWFwcGxpY2F0aW9u")
payload = {
    "sub": "ry1549160@gmail.com",
    "iat": int(time.time()),
    "exp": int(time.time()) + 86400
}
token = jwt.encode(payload, secret_key, algorithm="HS256")
print(token)
