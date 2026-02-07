import type { DomainInfo } from '../types'

export const syllabus: DomainInfo[] = [
  {
    id: 1,
    title: 'Networking Concepts',
    percentage: 23,
    topics: [
      { id: '1.1', title: 'Explain concepts related to the OSI reference model', domain: 1 },
      { id: '1.2', title: 'Compare and contrast networking appliances, applications, and functions', domain: 1 },
      { id: '1.3', title: 'Summarize cloud concepts and connectivity options', domain: 1 },
      { id: '1.4', title: 'Explain common networking ports, protocols, services, and traffic types', domain: 1 },
      { id: '1.5', title: 'Compare and contrast transmission media and transceivers', domain: 1 },
      { id: '1.6', title: 'Compare and contrast network topologies, architectures, and types', domain: 1 },
      { id: '1.7', title: 'Given a scenario, use appropriate IPv4 network addressing', domain: 1 },
      { id: '1.8', title: 'Summarize evolving use cases for modern network environments', domain: 1 },
    ],
  },
  {
    id: 2,
    title: 'Network Implementation',
    percentage: 20,
    topics: [
      { id: '2.1', title: 'Explain characteristics of routing technologies', domain: 2 },
      { id: '2.2', title: 'Given a scenario, configure switching technologies and features', domain: 2 },
      { id: '2.3', title: 'Given a scenario, select and configure wireless devices and technologies', domain: 2 },
      { id: '2.4', title: 'Explain important factors of physical installations', domain: 2 },
    ],
  },
  {
    id: 3,
    title: 'Network Operations',
    percentage: 19,
    topics: [
      { id: '3.1', title: 'Explain the purpose of organizational processes and procedures', domain: 3 },
      { id: '3.2', title: 'Given a scenario, use network monitoring technologies', domain: 3 },
      { id: '3.3', title: 'Explain disaster recovery (DR) concepts', domain: 3 },
      { id: '3.4', title: 'Given a scenario, implement IPv4 and IPv6 network services', domain: 3 },
      { id: '3.5', title: 'Compare and contrast network access and management methods', domain: 3 },
    ],
  },
  {
    id: 4,
    title: 'Network Security',
    percentage: 14,
    topics: [
      { id: '4.1', title: 'Explain the importance of basic network security concepts', domain: 4 },
      { id: '4.2', title: 'Summarize various types of attacks and their impact to the network', domain: 4 },
      { id: '4.3', title: 'Given a scenario, apply network security features, defense techniques, and solutions', domain: 4 },
    ],
  },
  {
    id: 5,
    title: 'Network Troubleshooting',
    percentage: 24,
    topics: [
      { id: '5.1', title: 'Explain the troubleshooting methodology', domain: 5 },
      { id: '5.2', title: 'Given a scenario, troubleshoot common cabling and physical interface issues', domain: 5 },
      { id: '5.3', title: 'Given a scenario, troubleshoot common issues with network services', domain: 5 },
      { id: '5.4', title: 'Given a scenario, troubleshoot common performance issues', domain: 5 },
      { id: '5.5', title: 'Given a scenario, use the appropriate tool or protocol to solve networking issues', domain: 5 },
    ],
  },
]
