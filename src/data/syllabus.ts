import type { DomainInfo } from '../types'

export const syllabus: DomainInfo[] = [
  {
    id: 1,
    title: 'Networking Concepts',
    percentage: 23,
    topics: [
      { id: '1.1', title: 'Compare and contrast OSI model layers', domain: 1 },
      { id: '1.2', title: 'Compare and contrast common networking hardware', domain: 1 },
      { id: '1.3', title: 'Compare and contrast protocols and port numbers', domain: 1 },
      { id: '1.4', title: 'Explain common networking services', domain: 1 },
      { id: '1.5', title: 'Compare and contrast transmission media and transceivers', domain: 1 },
      { id: '1.6', title: 'Compare and contrast network topologies, architectures, and types', domain: 1 },
      { id: '1.7', title: 'Given a scenario, use appropriate IPv4 network addressing', domain: 1 },
      { id: '1.8', title: 'Summarize evolving networking technologies', domain: 1 },
      { id: '1.0', title: 'General Networking Concepts (from PDF dumps)', domain: 1 },
    ],
  },
  {
    id: 2,
    title: 'Network Implementation',
    percentage: 20,
    topics: [
      { id: '2.1', title: 'Explain characteristics of routing technologies', domain: 2 },
      { id: '2.2', title: 'Given a scenario, configure switching technologies', domain: 2 },
      { id: '2.3', title: 'Given a scenario, select and configure wireless technologies', domain: 2 },
      { id: '2.4', title: 'Explain the purpose of network services', domain: 2 },
      { id: '2.0', title: 'General Network Implementation (from PDF dumps)', domain: 2 },
    ],
  },
  {
    id: 3,
    title: 'Network Operations',
    percentage: 18,
    topics: [
      { id: '3.1', title: 'Explain the purpose of organizational processes and procedures', domain: 3 },
      { id: '3.2', title: 'Given a scenario, use network monitoring technologies', domain: 3 },
      { id: '3.3', title: 'Explain disaster recovery and business continuity concepts', domain: 3 },
      { id: '3.4', title: 'Given a scenario, implement network hardening techniques', domain: 3 },
      { id: '3.0', title: 'General Network Ops / Security / Troubleshooting (from PDF dumps)', domain: 3 },
    ],
  },
  {
    id: 4,
    title: 'Network Security',
    percentage: 17,
    topics: [
      { id: '4.1', title: 'Explain common security concepts', domain: 4 },
      { id: '4.2', title: 'Compare and contrast common network vulnerabilities', domain: 4 },
      { id: '4.3', title: 'Given a scenario, apply network hardening techniques', domain: 4 },
      { id: '4.4', title: 'Compare and contrast remote access methods and security implications', domain: 4 },
      { id: '4.5', title: 'Explain the importance of physical security', domain: 4 },
    ],
  },
  {
    id: 5,
    title: 'Network Troubleshooting',
    percentage: 22,
    topics: [
      { id: '5.1', title: 'Explain the troubleshooting methodology', domain: 5 },
      { id: '5.2', title: 'Given a scenario, troubleshoot common cabling problems', domain: 5 },
      { id: '5.3', title: 'Given a scenario, troubleshoot common wireless connectivity issues', domain: 5 },
      { id: '5.4', title: 'Given a scenario, troubleshoot common network service issues', domain: 5 },
      { id: '5.5', title: 'Given a scenario, troubleshoot common network operations issues', domain: 5 },
    ],
  },
]
