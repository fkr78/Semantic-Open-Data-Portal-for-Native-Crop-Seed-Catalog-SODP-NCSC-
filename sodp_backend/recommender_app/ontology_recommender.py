# C:\Users\Kevlar\Sodp_Project\sodp_backend\recommender_app\ontology_recommender.py

import os
from SPARQLWrapper import SPARQLWrapper, JSON

# Set up the SPARQL endpoint
SPARQL_ENDPOINT = os.environ.get('SPARQL_ENDPOINT', 'http://localhost:3030/ncsc_data/query')
sparql = SPARQLWrapper(SPARQL_ENDPOINT)

def get_recommendations(crop_type_uri, climate_zone_uri, soil_type_uri, desired_trait_uri, general_keyword):
    """
    Constructs and executes a SPARQL query to find crop recommendations
    based on the user's selected criteria.
    """
    
    query = """
    PREFIX rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#>
    PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
    PREFIX ncso: <http://example.org/ncso#>
    SELECT DISTINCT ?crop ?commonName ?scientificName WHERE {
      ?crop rdf:type ncso:Crop .
      
      OPTIONAL { ?crop ncso:commonName ?commonName . }
      OPTIONAL { ?crop ncso:scientificName ?scientificName . }
    """

    if crop_type_uri:
        query += f"  ?crop ncso:hasCropType <{crop_type_uri}> .\n"
    
    if climate_zone_uri:
        query += f"  ?crop ncso:prefersClimateZone <{climate_zone_uri}> .\n"
    
    if soil_type_uri:
        query += f"  ?crop ncso:requiresSoilType <{soil_type_uri}> .\n"

    if desired_trait_uri:
        query += f"  ?crop ncso:hasDesiredTrait <{desired_trait_uri}> .\n"

    if general_keyword:
        keyword_filter = f"""
          FILTER(regex(?commonName, "{general_keyword}", "i") ||
                 regex(?scientificName, "{general_keyword}", "i"))
        """
        query += keyword_filter
        
    query += "}"
    
    print(f"Executing SPARQL query: {query}")
    
    try:
        sparql.setQuery(query)
        sparql.setReturnFormat(JSON)
        results = sparql.query().convert()
        
        recommendations = []
        if 'results' in results and 'bindings' in results['results']:
            for binding in results['results']['bindings']:
                rec = {
                    'crop': binding.get('crop', {}).get('value', ''),
                    'commonName': binding.get('commonName', {}).get('value', ''),
                    'scientificName': binding.get('scientificName', {}).get('value', ''),
                }
                recommendations.append(rec)
        # Corrected: Return the list directly, not nested in a dictionary.
        return recommendations
    except Exception as e:
        print(f"Error getting recommendations: {e}")
        return []