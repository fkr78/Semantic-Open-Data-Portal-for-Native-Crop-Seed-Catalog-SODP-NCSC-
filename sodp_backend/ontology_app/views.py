import requests
from rest_framework import views, status
from rest_framework.response import Response
from django.conf import settings

class OntologyGraphView(views.APIView):
    def get(self, request, *args, **kwargs):
        fuseki_url = settings.FUSEKI_SPARQL_ENDPOINT
        
        sparql_query = """
        SELECT ?s ?p ?o
        WHERE {
          ?s ?p ?o .
        }
        LIMIT 1000
        """

        headers = {'Accept': 'application/sparql-results+json'}
        params = {'query': sparql_query}
        
        try:
            response = requests.get(fuseki_url, params=params, headers=headers)
            response.raise_for_status()
            results = response.json()
            return Response(results, status=status.HTTP_200_OK)
        except requests.exceptions.RequestException as e:
            print(f"Error fetching ontology graph: {e}")
            return Response({'error': 'Failed to fetch ontology graph data.'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)