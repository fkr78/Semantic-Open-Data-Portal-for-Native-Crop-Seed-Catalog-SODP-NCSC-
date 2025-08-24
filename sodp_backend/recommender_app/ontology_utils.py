import os
from SPARQLWrapper import SPARQLWrapper, JSON

# Set up the SPARQL endpoint
SPARQL_ENDPOINT = os.environ.get('SPARQL_ENDPOINT', 'http://localhost:3030/ncsc_data/query')
sparql = SPARQLWrapper(SPARQL_ENDPOINT)

# Helper function to fetch and process data from the ontology
def fetch_data_from_ontology(query):
    try:
        sparql.setQuery(query)
        sparql.setReturnFormat(JSON)
        results = sparql.query().convert()
        
        if 'results' in results and 'bindings' in results['results']:
            processed_data = []
            for binding in results['results']['bindings']:
                item = {}
                if 'uri' in binding:
                    item['uri'] = binding['uri'].get('value', '')
                if 'label' in binding:
                    item['label'] = binding['label'].get('value', '')
                if 'dataTypeHint' in binding:
                    item['dataTypeHint'] = binding['dataTypeHint'].get('value', '')
                
                if item.get('uri') and item.get('label'):
                    processed_data.append(item)
            return processed_data
        else:
            print("Warning: SPARQL query did not return expected format.")
            return []
    except Exception as e:
        print(f"Error fetching data with query: {e}")
        return []

# --- Final, Robust Functions to get all options from the ontology ---

def get_crop_types():
    # Query for subclasses of ncso:CropType
    query = """
    PREFIX rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#>
    PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
    PREFIX ncso: <http://example.org/ncso#>
    SELECT DISTINCT ?uri ?label WHERE {
      ?uri rdfs:subClassOf ncso:CropType .
      ?uri rdfs:label ?label .
      FILTER(!isBLANK(?uri))
      FILTER(?uri != ncso:CropType)
    }
    """
    return fetch_data_from_ontology(query)

def get_climate_zones():
    # Query for individuals of ncso:ClimateZone, extracting label from URI if needed
    query = """
    PREFIX rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#>
    PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
    PREFIX ncso: <http://example.org/ncso#>
    SELECT DISTINCT ?uri (COALESCE(?lbl, ?uriFragment) AS ?label) WHERE {
      ?uri rdf:type ncso:ClimateZone .
      OPTIONAL { ?uri rdfs:label ?lbl . }
      BIND(STRAFTER(STR(?uri), "#") AS ?uriFragment)
      FILTER(!isBLANK(?uri))
    }
    """
    return fetch_data_from_ontology(query)

def get_soil_types():
    # Query for individuals of ncso:SoilType, extracting label from URI if needed
    query = """
    PREFIX rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#>
    PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
    PREFIX ncso: <http://example.org/ncso#>
    SELECT DISTINCT ?uri (COALESCE(?lbl, ?uriFragment) AS ?label) WHERE {
      ?uri rdf:type ncso:SoilType .
      OPTIONAL { ?uri rdfs:label ?lbl . }
      BIND(STRAFTER(STR(?uri), "#") AS ?uriFragment)
      FILTER(!isBLANK(?uri))
    }
    """
    return fetch_data_from_ontology(query)

def get_desired_traits():
    # Query for individuals of ncso:DesiredTrait, using ncso:traitDescription as the label
    query = """
    PREFIX rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#>
    PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
    PREFIX ncso: <http://example.org/ncso#>
    SELECT DISTINCT ?uri ?label WHERE {
      ?uri rdf:type ncso:DesiredTrait .
      OPTIONAL { ?uri ncso:traitDescription ?label . }
      FILTER(!isBLANK(?uri))
    }
    """
    return fetch_data_from_ontology(query)

# This function is new and also necessary for the recommender
def get_recommendations(crop_type_uri, climate_zone_uri, soil_type_uri, desired_trait_uri, general_keyword):
    """
    This is a placeholder for your actual recommendation logic.
    It should construct a SPARQL query and return results.
    """
    # Placeholder query, you need to replace this with your actual logic
    query = f"""
    PREFIX rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#>
    PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
    PREFIX ncso: <http://example.org/ncso#>
    SELECT DISTINCT ?crop ?commonName ?scientificName WHERE {{
      ?crop rdf:type ncso:Crop .
      OPTIONAL {{ ?crop ncso:commonName ?commonName . }}
      OPTIONAL {{ ?crop ncso:scientificName ?scientificName . }}
      FILTER(regex(?commonName, "{general_keyword}", "i") || regex(?scientificName, "{general_keyword}", "i"))
    }}
    """
    try:
        sparql.setQuery(query)
        sparql.setReturnFormat(JSON)
        results = sparql.query().convert()
        
        recommendations = []
        for binding in results['results']['bindings']:
            rec = {
                'uri': binding.get('crop', {}).get('value'),
                'commonName': binding.get('commonName', {}).get('value', ''),
                'scientificName': binding.get('scientificName', {}).get('value', '')
            }
            recommendations.append(rec)
        return recommendations
    except Exception as e:
        print(f"Error executing recommendation query: {e}")
        return []