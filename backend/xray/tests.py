from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APIClient
from django.contrib.auth import get_user_model

User = get_user_model()


class BasicApiTests(TestCase):
	def setUp(self):
		self.client = APIClient()

	def test_register_and_login(self):
		resp = self.client.post(reverse('register'), data={
			'username': 'testuser',
			'email': 't@example.com',
			'password': 'testpass123',
			'first_name': 'Test',
			'last_name': 'User'
		})
		self.assertEqual(resp.status_code, 201)
		login = self.client.post(reverse('token_obtain_pair'), data={'username': 'testuser', 'password': 'testpass123'})
		self.assertEqual(login.status_code, 200)
		self.assertIn('access', login.data)
