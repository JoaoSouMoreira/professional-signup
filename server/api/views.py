from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Professional
from .serializers import ProfessionalSerializer


class ProfessionalViewSet(viewsets.ModelViewSet):
    queryset = Professional.objects.all()
    serializer_class = ProfessionalSerializer

    def get_queryset(self):
        queryset = super().get_queryset()
        source = self.request.query_params.get('source')
        if source:
            queryset = queryset.filter(source=source)
        return queryset

    @action(detail=False, methods=['post'])
    def bulk(self, request):
        data = request.data
        if not isinstance(data, list):
            return Response(
                {"error": "Expected a list of items"}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        results = []
        for item in data:
            email = item.get('email')
            phone = item.get('phone')
            instance = None
            
            if email:
                instance = Professional.objects.filter(email=email).first()
            elif phone:
                instance = Professional.objects.filter(phone=phone).first()
            
            serializer = self.get_serializer(instance, data=item, partial=True) if instance else self.get_serializer(data=item)
            
            if serializer.is_valid():
                serializer.save()
                results.append(serializer.data)
            else:
                results.append({"error": serializer.errors, "input": item})
        
        return Response(results, status=status.HTTP_200_OK)