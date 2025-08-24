// src/components/OntologyTree.js
import React, { useState } from 'react';
import { FaChevronRight, FaChevronDown } from 'react-icons/fa';

const OntologyTree = ({ node }) => {
    const [isOpen, setIsOpen] = useState(false);

    const toggleOpen = () => {
        setIsOpen(!isOpen);
    };

    const hasChildren = node.children && node.children.length > 0;

    return (
        <div className="ontology-tree-node">
            <div className="node-header" onClick={hasChildren ? toggleOpen : null}>
                <span className="toggle-icon">
                    {hasChildren && (isOpen ? <FaChevronDown /> : <FaChevronRight />)}
                </span>
                <span className="node-label">{node.label}</span>
            </div>
            {isOpen && hasChildren && (
                <div className="node-children">
                    {node.children.map(childNode => (
                        <OntologyTree key={childNode.uri} node={childNode} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default OntologyTree;