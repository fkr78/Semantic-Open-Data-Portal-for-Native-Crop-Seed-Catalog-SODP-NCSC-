import requests
from rest_framework import views, status
from rest_framework.response import Response
from django.conf import settings

def execute_sparql_query(sparql_query):
    """
    Sends a SPARQL query to the Fuseki server and returns the JSON response.
    """
    fuseki_url = settings.FUSEKI_SPARQL_ENDPOINT
    headers = {'Accept': 'application/sparql-results+json'}
    params = {'query': sparql_query}
    try:
        response = requests.get(fuseki_url, params=params, headers=headers)
        response.raise_for_status()
        return response.json()
    except requests.exceptions.RequestException as e:
        print(f"Error during SPARQL query: {e}")
        return None

class SemanticSearchView(views.APIView):
    """
    API endpoint for a keyword-based semantic search.
    It constructs a SPARQL query to find triples matching the keyword
    and formats the results for a simpler frontend display.
    """
    def get(self, request, *args, **kwargs):
        query_text = request.query_params.get('q', '')
        if not query_text:
            return Response({'error': 'Query parameter "q" is required.'}, status=status.HTTP_400_BAD_REQUEST)

        sparql_query = f"""
        PREFIX rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#>
        PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
        PREFIX ncso: <http://example.org/ncso#>
        
        SELECT ?subject ?predicate ?object WHERE {{
          ?subject ?predicate ?object .
          FILTER (regex(str(?subject), "{query_text}", "i") ||
                  regex(str(?object), "{query_text}", "i") ||
                  regex(str(?predicate), "{query_text}", "i"))
        }}
        LIMIT 100
        """
        results = execute_sparql_query(sparql_query)

        # --- FIX #1: This section was added to correctly format the results ---
        if results and 'results' in results and 'bindings' in results['results']:
            formatted_results = []
            for binding in results['results']['bindings']:
                # Get the value, or an empty string if not present
                subject = binding.get('subject', {}).get('value', '')
                predicate = binding.get('predicate', {}).get('value', '')
                obj = binding.get('object', {}).get('value', '')
                
                # Append to our list of formatted results
                formatted_results.append({
                    'subject': subject,
                    'predicate': predicate,
                    'object': obj
                })
            return Response(formatted_results, status=status.HTTP_200_OK)
        else:
            # Handle cases where no results are found or the query failed
            return Response([], status=status.HTTP_200_OK)
        # ----------------------------------------------------------------------

class SparqlQueryView(views.APIView):
    """
    API endpoint for executing a direct SPARQL query.
    It passes the query string to Fuseki and returns the results.
    """
    def get(self, request, *args, **kwargs):
        sparql_query_string = request.query_params.get('query', '')
        if not sparql_query_string:
            return Response({'error': 'Query parameter "query" is required.'}, status=status.HTTP_400_BAD_REQUEST)

        results = execute_sparql_query(sparql_query_string)

        # --- FIX #2: This section was added to correctly format the results ---
        if results and 'results' in results and 'bindings' in results['results']:
            # The frontend is expecting a simple array of bindings
            return Response(results['results']['bindings'], status=status.HTTP_200_OK)
        else:
            # Return an empty list if there are no results or the query failed
            return Response([], status=status.HTTP_200_OK)
        # ----------------------------------------------------------------------