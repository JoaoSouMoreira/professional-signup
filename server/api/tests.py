from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from .models import Professional

class ProfessionalTests(APITestCase):
    def setUp(self):
        self.professional_data = {
            'full_name': 'John Doe',
            'email': 'john@example.com',
            'job_title': 'Software Engineer',
            'company_name': 'Tech Corp',
            'source': 'direct'
        }
        # The router in urls.py registers 'professionals', so the basename defaults to 'professional'
        self.list_url = reverse('professional-list')
        self.bulk_url = reverse('professional-bulk')

    def test_create_professional(self):
        """
        Ensure we can create a new professional object.
        """
        response = self.client.post(self.list_url, self.professional_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Professional.objects.count(), 1)
        self.assertEqual(Professional.objects.get().full_name, 'John Doe')

    def test_create_professional_invalid_email(self):
        """
        Ensure invalid email raises an error.
        """
        data = self.professional_data.copy()
        data['email'] = 'not-an-email'
        response = self.client.post(self.list_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('email', response.data)

    def test_list_professionals(self):
        """
        Ensure we can list professionals.
        """
        Professional.objects.create(**self.professional_data)
        response = self.client.get(self.list_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)

    def test_filter_professionals_by_source(self):
        """
        Ensure we can filter professionals by source.
        """
        Professional.objects.create(full_name='P1', email='p1@test.com', source='direct')
        Professional.objects.create(full_name='P2', email='p2@test.com', source='partner')
        
        response = self.client.get(self.list_url, {'source': 'partner'})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['email'], 'p2@test.com')

    def test_bulk_create_professionals(self):
        """
        Ensure we can bulk create professionals.
        """
        data = [
            {'full_name': 'Bulk 1', 'email': 'bulk1@test.com', 'source': 'direct'},
            {'full_name': 'Bulk 2', 'email': 'bulk2@test.com', 'source': 'internal'}
        ]
        response = self.client.post(self.bulk_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 2)
        self.assertEqual(Professional.objects.count(), 2)

    def test_bulk_update_existing_professional(self):
        """
        Ensure bulk upload updates existing professional if email matches.
        """
        existing = Professional.objects.create(
            full_name='Old Name', 
            email='exist@test.com', 
            source='direct'
        )
        
        data = [{'full_name': 'New Name', 'email': 'exist@test.com', 'source': 'partner'}]
        response = self.client.post(self.bulk_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        
        existing.refresh_from_db()
        self.assertEqual(existing.full_name, 'New Name')
        self.assertEqual(existing.source, 'partner')

    def test_bulk_partial_failure(self):
        """
        Ensure bulk upload handles partial failures gracefully.
        """
        data = [
            {'full_name': 'Valid', 'email': 'valid@test.com', 'source': 'direct'},
            {'full_name': 'Invalid', 'email': 'not-an-email', 'source': 'direct'}
        ]
        response = self.client.post(self.bulk_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        
        self.assertEqual(len(response.data), 2)
        self.assertIn('id', response.data[0]) # First succeeded
        self.assertIn('error', response.data[1]) # Second failed
        self.assertEqual(Professional.objects.count(), 1)
