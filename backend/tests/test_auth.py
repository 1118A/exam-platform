def test_register_and_login_flow(client):
    # 1. Register a new user with Student role
    reg_payload = {
        "email": "student@exam.com",
        "username": "exam_student",
        "password": "securepassword",
        "is_active": True,
        "is_superuser": False,
        "roles": ["Student"]
    }
    response = client.post("/api/v1/auth/register", json=reg_payload)
    assert response.status_code == 201
    res_data = response.json()
    assert res_data["success"] is True
    assert res_data["data"]["email"] == "student@exam.com"

    # 2. Login to receive access and refresh token
    login_payload = {
        "email": "student@exam.com",
        "password": "securepassword"
    }
    response = client.post("/api/v1/auth/login", json=login_payload)
    assert response.status_code == 200
    res_data = response.json()
    assert res_data["success"] is True
    assert "access_token" in res_data["data"]
    access_token = res_data["data"]["access_token"]

    # 3. Retrieve user profile details using the access token
    headers = {"Authorization": f"Bearer {access_token}"}
    response = client.get("/api/v1/auth/me", headers=headers)
    assert response.status_code == 200
    res_data = response.json()
    assert res_data["success"] is True
    assert res_data["data"]["username"] == "exam_student"
