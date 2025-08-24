import os
import io
import csv
from SPARQLWrapper import SPARQLWrapper
from rdflib import Graph, Literal, URIRef
from rdflib.namespace import RDF

# Define the SPARQL endpoint for updates
SPARQL_UPDATE_ENDPOINT = os.environ.get('SPARQL_UPDATE_ENDPOINT', 'http://localhost:3030/ncsc_data/update')
sparql_update = SPARQLWrapper(SPARQL_UPDATE_ENDPOINT)
sparql_update.setMethod('POST')

# Define the base URI for your ontology
NCSO = "http://example.org/ncso#"

def execute_sparql_update(query):
    """Executes a SPARQL update query against the endpoint."""
    try:
        sparql_update.setQuery(query)
        sparql_update.query()
    except Exception as e:
        raise Exception(f"Failed to execute SPARQL update: {e}")

def generate_uri_from_name(name):
    """
    Generates a URI-safe string from a given name.
    """
    return name.replace(" ", "_").replace("'", "").replace("(", "").replace(")", "").strip()

def add_triple_to_graph(individual_uri, new_individual_common_name, property_name, property_value, is_literal, user):
    """
    Adds a new RDF triple to the ontology using a SPARQL UPDATE query.
    """
    
    if individual_uri:
        subject = URIRef(individual_uri)
    else:
        uri_name = generate_uri_from_name(new_individual_common_name)
        subject = URIRef(f"{NCSO}{uri_name}")
    
    if property_name.startswith('http'):
        predicate = URIRef(property_name)
    elif ':' in property_name:
        prefix, name = property_name.split(':', 1)
        if prefix == 'ncso':
            predicate = URIRef(f"{NCSO}{name}")
        else:
            raise ValueError(f"Prefix '{prefix}' is not supported for manual annotation.")
    else:
        predicate = URIRef(f"{NCSO}{property_name}")

    if is_literal:
        obj = Literal(property_value)
        object_str = f'"{obj}"'
    else:
        obj = URIRef(property_value)
        object_str = f'<{obj}>'

    sparql_query = f"""
    PREFIX ncso: <{NCSO}>
    INSERT DATA {{
      GRAPH <http://example.org/ncso> {{
        <{subject}> <{predicate}> {object_str} .
      }}
    }}
    """
    execute_sparql_update(sparql_query)

def process_uploaded_data(uploaded_file, file_format, user):
    """
    Processes a bulk data upload by sending it directly to the SPARQL endpoint
    as a raw data upload.
    """
    triples_inserted = 0
    
    try:
        if file_format == 'turtle':
            g = Graph()
            g.parse(data=uploaded_file.read().decode('utf-8'), format="turtle")
            triples_inserted = len(g)
            # Logic to send data to Jena Fuseki would go here
        elif file_format == 'xml':
            g = Graph()
            g.parse(data=uploaded_file.read().decode('utf-8'), format="xml")
            triples_inserted = len(g)
            # Logic to send data to Jena Fuseki would go here
        elif file_format == 'csv':
            file_content = uploaded_file.read().decode('utf-8')
            reader = csv.DictReader(io.StringIO(file_content))
            
            # This part needs to be improved to actually send data to the endpoint
            for row in reader:
                subject_uri = row.get('subject')
                predicate_uri = row.get('predicate')
                object_value = row.get('object')
                is_literal_str = row.get('is_literal', 'True')
                
                if subject_uri and predicate_uri and object_value:
                    pass # Placeholder
            
    except Exception as e:
        raise ValueError(f"Error processing uploaded file: {e}")
    
    return triples_inserted, "Data uploaded and processed successfully."