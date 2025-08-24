import requests
import json
import logging
from django.conf import settings

logger = logging.getLogger(__name__)

# --- Reusable SPARQL Query Execution Function ---
def execute_sparql_query(query, endpoint_url=None):
    """
    Executes a SPARQL SELECT query against the configured Fuseki endpoint.

    Args:
        query (str): The SPARQL SELECT query string.
        endpoint_url (str, optional): The Fuseki SPARQL endpoint URL.
                                      Defaults to settings.FUSEKI_SPARQL_ENDPOINT.

    Returns:
        list: A list of dictionaries, where each dictionary represents a binding
              set from the SPARQL results. Returns an empty list if no results
              or on recoverable errors (e.g., malformed query leading to no bindings).
              Returns None on critical errors (e.g., network, server down).
    """
    # Changed default to match settings.py's default for consistency
    if endpoint_url is None:
        endpoint_url = getattr(settings, 'FUSEKI_SPARQL_ENDPOINT', "http://localhost:3030/ncsc_data/query")

    if not endpoint_url:
        logger.error("Fuseki SPARQL query endpoint is not configured in settings.py.")
        return None

    headers = {
        'Accept': 'application/sparql-results+json'
    }
    params = {
        'query': query
    }

    try:
        logger.debug(f"Executing SELECT query against: {endpoint_url}")
        logger.debug(f"Query: {query}")
        response = requests.get(endpoint_url, params=params, headers=headers, timeout=30)
        response.raise_for_status()  # Raise an HTTPError for bad responses (4xx or 5xx)
        
        data = response.json()
        
        if 'results' in data and 'bindings' in data['results']:
            logger.debug(f"SPARQL SELECT query successful. Returned {len(data['results']['bindings'])} results.")
            return data['results']['bindings']
        else:
            logger.warning("SPARQL SELECT query response did not contain expected 'results' or 'bindings'. Response: %s", data)
            return [] # Return an empty list if no bindings

    except requests.exceptions.RequestException as e:
        logger.error(f"Error communicating with Fuseki SPARQL query endpoint: {e}")
        return None
    except json.JSONDecodeError:
        logger.error(f"Error decoding JSON response from Fuseki query endpoint. Response text: {response.text}")
        return None
    except Exception as e:
        logger.error(f"An unexpected error occurred during SPARQL SELECT query execution: {e}", exc_info=True)
        return None

# --- Reusable SPARQL Update Execution Function ---
def update_sparql_query(query, endpoint_url=None):
    """
    Executes a SPARQL UPDATE query against the configured Fuseki update endpoint.

    Args:
        query (str): The SPARQL UPDATE query string.
        endpoint_url (str, optional): The Fuseki SPARQL update endpoint URL.
                                      Defaults to settings.FUSEKI_UPDATE_ENDPOINT.

    Returns:
        bool: True if the update was successful (HTTP 2xx status), False otherwise.
    """
    # Changed default to match settings.py's default for consistency
    if endpoint_url is None:
        endpoint_url = getattr(settings, 'FUSEKI_UPDATE_ENDPOINT', "http://localhost:3030/ncsc_data/update")

    if not endpoint_url:
        logger.error("Fuseki SPARQL update endpoint is not configured in settings.py.")
        return False

    headers = {
        'Content-Type': 'application/sparql-update'
    }

    try:
        logger.debug(f"Executing UPDATE query against: {endpoint_url}")
        logger.debug(f"Query: {query}")
        response = requests.post(endpoint_url, data=query.encode('utf-8'), headers=headers, timeout=30)
        response.raise_for_status() # Raise an HTTPError for bad responses (4xx or 5xx)
        logger.info(f"SPARQL UPDATE query successful. Status: {response.status_code}")
        return True
    except requests.exceptions.RequestException as e:
        logger.error(f"Error communicating with Fuseki SPARQL update endpoint: {e}")
        return False
    except Exception as e:
        logger.error(f"An unexpected error occurred during SPARQL UPDATE query execution: {e}", exc_info=True)
        return False

# --- Function to Upload RDF file to Jena Fuseki ---
def upload_rdf_to_jena(file_content, filename, content_type, endpoint_url=None):
    """
    Uploads an RDF file (e.g., TTL, OWL) to a Jena Fuseki graph store.

    Args:
        file_content (bytes): The content of the RDF file as bytes.
        filename (str): The original filename (for logging/debugging, not directly used in request).
        content_type (str): The MIME type of the RDF file (e.g., 'text/turtle', 'application/rdf+xml').
        endpoint_url (str, optional): The Fuseki graph store endpoint URL.
                                      Defaults to settings.FUSEKI_UPLOAD_ENDPOINT.

    Returns:
        bool: True if the upload was successful (HTTP 2xx status), False otherwise.
    """
    # Changed default to match settings.py's default for consistency
    if endpoint_url is None:
        endpoint_url = getattr(settings, 'FUSEKI_UPLOAD_ENDPOINT', "http://localhost:3030/ncsc_data/data")

    if not endpoint_url:
        logger.error("Fuseki upload endpoint is not configured in settings.py.")
        return False

    headers = {
        'Content-Type': content_type,
        'Slug': filename # Optional: Can be used by Fuseki to suggest graph name
    }

    try:
        logger.info(f"Uploading file '{filename}' ({content_type}) to Fuseki graph store: {endpoint_url}")
        response = requests.post(endpoint_url, data=file_content, headers=headers, timeout=60)
        response.raise_for_status() # Raise an HTTPError for bad responses (4xx or 5xx)
        logger.info(f"RDF file '{filename}' uploaded successfully. Status: {response.status_code}")
        return True
    except requests.exceptions.RequestException as e:
        logger.error(f"Error uploading RDF file '{filename}' to Fuseki: {e}")
        return False
    except Exception as e:
        logger.error(f"An unexpected error occurred during RDF file upload for '{filename}': {e}", exc_info=True)
        return False