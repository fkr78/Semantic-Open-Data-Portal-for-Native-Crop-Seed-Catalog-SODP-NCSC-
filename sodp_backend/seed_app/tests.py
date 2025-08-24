from django.test import TestCase, Client
from django.contrib.auth.models import User
from django.urls import reverse
import json
from unittest.mock import patch

class SeedAppTests(TestCase):
    def setUp(self):
        self.client = Client()
        self.user = User.objects.create_user(
            username='kalvar', email='kalvar@example.com', password='Pass@123'
        )
        self.fuseki_url = "http://localhost:3030/ncsc_data/query"

    def test_user_login_success(self):
        response = self.client.post(
            reverse('seed-login'),
            json.dumps({'username': 'kalvar', 'password': 'Pass@123'}),
            content_type='application/json'
        )
        self.assertEqual(response.status_code, 200)
        self.assertJSONEqual(response.content, {
            'message': 'Login successful', 'username': 'kalvar'
        })

    def test_user_login_failure(self):
        response = self.client.post(
            reverse('seed-login'),
            json.dumps({'username': 'kalvar', 'password': 'wrong'}),
            content_type='application/json'
        )
        self.assertEqual(response.status_code, 400)
        self.assertJSONEqual(response.content, {'error': 'Invalid credentials'})

    @patch('requests.post')
    def test_search_seed_data(self, mock_post):
        mock_post.return_value.status_code = 200
        mock_post.return_value.json.return_value = {
            'results': {'bindings': [
                {'seed': {'value': 'http://example.org/ncso#Sorghum'},
                 'name': {'value': 'Sorghum'},
                 'type': {'value': 'Cereal'}}
            ]}
        }
        response = self.client.get(reverse('seed-search'), {'q': 'sorghum'})
        self.assertEqual(response.status_code, 200)
        self.assertJSONEqual(response.content, {
            'results': [{
                'seed_uri': 'http://example.org/ncso#Sorghum',
                'name': 'Sorghum',
                'type': 'Cereal',
                'condition': '',
                'origin': '',
                'growing_method': '',
                'genetic_info': ''
            }]
        })

    def test_upload_seed_data_unauthenticated(self):
        response = self.client.post(
            reverse('seed-upload'),
            json.dumps({'seed_name': 'Sorghum', 'seed_type': 'Cereal'}),
            content_type='application/json'
        )
        self.assertEqual(response.status_code, 401)
        self.assertJSONEqual(response.content, {'error': 'Authentication required'})

    @patch('requests.post')
    def test_upload_seed_data_authenticated(self, mock_post):
        self.client.login(username='kalvar', password='Pass@123')
        mock_post.return_value.status_code = 200
        response = self.client.post(
            reverse('seed-upload'),
            json.dumps({
                'seed_name': 'Sorghum',
                'seed_type': 'Cereal',
                'soil_type': 'Loamy',
                'origin': 'LowlandsTigray'
            }),
            content_type='application/json'
        )
        self.assertEqual(response.status_code, 200)
        self.assertJSONEqual(response.content, {
            'message': 'Seed data uploaded successfully!'
        })

    def test_user_register_success(self):
        response = self.client.post(
            reverse('seed-register'),
            json.dumps({
                'username': 'newuser',
                'email': 'newuser@example.com',
                'password': 'NewPass@123'
            }),
            content_type='application/json'
        )
        self.assertEqual(response.status_code, 200)
        self.assertJSONEqual(response.content, {'message': 'Registration successful'})

    def test_forgot_password(self):
        response = self.client.post(
            reverse('seed-forgot-password'),
            json.dumps({'email': 'kalvar@example.com'}),
            content_type='application/json'
        )
        self.assertEqual(response.status_code, 200)
        self.assertJSONEqual(response.content, {
            'message': 'Password reset link sent to your email (for demonstration purposes only).'
        })