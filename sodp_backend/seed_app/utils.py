# sodp_backend/seed_app/utils.py

import requests
import json
from rdflib import Graph, Literal, URIRef # You'll need rdflib for the UploadView in views.py

# --- Fuseki Configuration ---
FUSEKI_BASE_URL = "http://localhost:3030"
FUSEKI_DATASET = "ncsc_data" # The name of your dataset on Fuseki (adjust if different)

FUSEKI_QUERY_ENDPOINT = f"{FUSEKI_BASE_URL}/{FUSEKI_DATASET}/query"
FUSEKI_UPDATE_ENDPOINT = f"{FUSEKI_BASE_URL}/{FUSEKI_DATASET}/update"

# Define your Native Crop Seed Ontology (NCSO) base URI
NCSO = "http://example.org/ncso#" # Make sure this matches your ontology's base URI

def query_fuseki(sparql_query):
    """
    Sends a SPARQL SELECT query to Fuseki and returns JSON results.
    """
    headers = {'Accept': 'application/sparql-results+json'}
    params = {'query': sparql_query}
    try:
        response = requests.get(FUSEKI_QUERY_ENDPOINT, headers=headers, params=params)
        response.raise_for_status() # Raise an exception for bad status codes
        return response.json()['results']['bindings']
    except requests.exceptions.RequestException as e:
        print(f"Error querying Fuseki: {e}")
        return None
    except KeyError:
        print("Fuseki response missing 'results' or 'bindings' key.")
        return None
    except json.JSONDecodeError:
        print("Failed to decode JSON from Fuseki response.")
        print(f"Response content: {response.text}")
        return None

def update_fuseki(sparql_update_query):
    """
    Sends a SPARQL UPDATE query to Fuseki.
    """
    headers = {'Content-Type': 'application/sparql-update'}
    try:
        response = requests.post(FUSEKI_UPDATE_ENDPOINT, headers=headers, data=sparql_update_query)
        response.raise_for_status() # Raise an exception for bad status codes
        return True
    except requests.exceptions.RequestException as e:
        print(f"Error updating Fuseki: {e}")
        return False