# C:\Users\Kevlar\Sodp_Project\sodp_backend\statistics_app\views.py

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
import os
from SPARQLWrapper import SPARQLWrapper, JSON

# Set up the SPARQL endpoint
SPARQL_ENDPOINT = os.environ.get('SPARQL_ENDPOINT', 'http://localhost:3030/ncsc_data/query')
sparql = SPARQLWrapper(SPARQL_ENDPOINT)

def get_sparql_results(query):
    sparql.setQuery(query)
    sparql.setReturnFormat(JSON)
    results = sparql.query().convert()
    return results['results']['bindings']

class StatisticsView(APIView):
    def get(self, request):
        try:
            # Query 1: Total number of triples
            total_triples_query = """
            SELECT (COUNT(*) AS ?count) WHERE { ?s ?p ?o }
            """
            total_triples_count = int(get_sparql_results(total_triples_query)[0]['count']['value'])
            
            # Query 2: Distribution of crop types (based on ncso:hasCropType)
            crop_type_distribution_query = """
            PREFIX rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#>
            PREFIX ncso: <http://example.org/ncso#>
            PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
            SELECT ?cropTypeLabel (COUNT(?crop) AS ?count) WHERE {
                ?crop rdf:type ncso:Crop .
                ?crop ncso:hasCropType ?cropType .
                OPTIONAL { ?cropType rdfs:label ?cropTypeLabel . }
            }
            GROUP BY ?cropTypeLabel
            ORDER BY DESC(?count)
            """
            crop_type_distribution = {
                item.get('cropTypeLabel', {}).get('value', 'Unknown'): int(item['count']['value'])
                for item in get_sparql_results(crop_type_distribution_query)
            }

            # Query 3: Geographical cultivation area distribution (based on ncso:grownIn)
            geo_distribution_query = """
            PREFIX rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#>
            PREFIX ncso: <http://example.org/ncso#>
            PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
            SELECT ?locationLabel (COUNT(?crop) AS ?count) WHERE {
                ?crop rdf:type ncso:Crop .
                ?crop ncso:grownIn ?location .
                OPTIONAL { ?location rdfs:label ?locationLabel . }
            }
            GROUP BY ?locationLabel
            ORDER BY DESC(?count)
            """
            geo_distribution = {
                item.get('locationLabel', {}).get('value', 'Unknown'): int(item['count']['value'])
                for item in get_sparql_results(geo_distribution_query)
            }
            
            # Query 4: Rainfall requirement distribution (based on ncso:rainfallRequirement)
            rainfall_distribution_query = """
            PREFIX rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#>
            PREFIX ncso: <http://example.org/ncso#>
            SELECT ?rainfall (COUNT(?crop) AS ?count) WHERE {
                ?crop rdf:type ncso:Crop .
                ?crop ncso:hasPlantingCondition ?condition .
                ?condition ncso:rainfallRequirement ?rainfall .
            }
            GROUP BY ?rainfall
            ORDER BY DESC(?count)
            """
            rainfall_distribution = {
                item['rainfall']['value']: int(item['count']['value'])
                for item in get_sparql_results(rainfall_distribution_query)
            }
            
            # Query 5: Distribution of desired traits (based on ncso:hasDesiredTrait)
            desired_trait_distribution_query = """
            PREFIX rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#>
            PREFIX ncso: <http://example.org/ncso#>
            PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
            SELECT ?traitLabel (COUNT(?crop) AS ?count) WHERE {
                ?crop rdf:type ncso:Crop .
                ?crop ncso:hasDesiredTrait ?trait .
                OPTIONAL { ?trait rdfs:label ?traitLabel . }
            }
            GROUP BY ?traitLabel
            ORDER BY DESC(?count)
            """
            desired_trait_distribution = {
                item.get('traitLabel', {}).get('value', 'Unknown'): int(item['count']['value'])
                for item in get_sparql_results(desired_trait_distribution_query)
            }

            # Query 6: Distribution of soil types (based on ncso:requiresSoilType)
            soil_type_distribution_query = """
            PREFIX rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#>
            PREFIX ncso: <http://example.org/ncso#>
            PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
            SELECT ?soilTypeLabel (COUNT(?crop) AS ?count) WHERE {
                ?crop rdf:type ncso:Crop .
                ?crop ncso:requiresSoilType ?soilType .
                OPTIONAL { ?soilType rdfs:label ?soilTypeLabel . }
            }
            GROUP BY ?soilTypeLabel
            ORDER BY DESC(?count)
            """
            soil_type_distribution = {
                item.get('soilTypeLabel', {}).get('value', 'Unknown'): int(item['count']['value'])
                for item in get_sparql_results(soil_type_distribution_query)
            }

            # Query 7: Distribution of cultural uses (based on ncso:hasCulturalUse)
            cultural_use_distribution_query = """
            PREFIX rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#>
            PREFIX ncso: <http://example.org/ncso#>
            PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
            SELECT ?culturalUseLabel (COUNT(?crop) AS ?count) WHERE {
                ?crop rdf:type ncso:Crop .
                ?crop ncso:hasCulturalUse ?culturalUse .
                OPTIONAL { ?culturalUse rdfs:label ?culturalUseLabel . }
            }
            GROUP BY ?culturalUseLabel
            ORDER BY DESC(?count)
            """
            cultural_use_distribution = {
                item.get('culturalUseLabel', {}).get('value', 'Unknown'): int(item['count']['value'])
                for item in get_sparql_results(cultural_use_distribution_query)
            }

            stats_data = {
                "total_triples": total_triples_count,
                "crop_type_distribution": crop_type_distribution,
                "geographical_distribution": geo_distribution,
                "rainfall_distribution": rainfall_distribution,
                "desired_trait_distribution": desired_trait_distribution,
                "soil_type_distribution": soil_type_distribution,
                "cultural_use_distribution": cultural_use_distribution,
            }

            return Response(stats_data, status=status.HTTP_200_OK)
        except Exception as e:
            error_message = f"An error occurred while fetching statistics from the SPARQL endpoint: {e}"
            print(f"Error in StatisticsView: {error_message}")
            return Response({"error": error_message}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)