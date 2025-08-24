import requests
import json

url = "http://127.0.0.1:8000/api/auth/register/"

payload = {
    "username": "testuser",
    "email": "test@example.com",
    "password": "testpass123",
    "password2": "testpass123",  # <-- We added this line
    "first_name": "Test",
    "last_name": "User"
}

headers = {
    "Content-Type": "application/json"
}

try:
    response = requests.post(url, data=json.dumps(payload), headers=headers)
    response.raise_for_status()
    print("Registration successful!")
    print("Status Code:", response.status_code)
    print("Response:", response.json())
except requests.exceptions.HTTPError as err:
    print("HTTP Error:", err)
    print("Status Code:", err.response.status_code)
    print("Response:", err.response.text)
except requests.exceptions.RequestException as err:
    print("An error occurred:", err)