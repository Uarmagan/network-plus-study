#!/usr/bin/env npx tsx
/**
 * Keyword-based classifier for N10-009 questions → exam objectives.
 * Maps each question to the most specific sub-topic (1.1 through 5.5).
 */

import { readFileSync, writeFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

// ── Topic keyword map (from official N10-009 syllabus) ──────────────
// Each topic has weighted keywords. More specific terms get higher weight.
const topicKeywords: Record<string, { keywords: string[], weight?: number }[]> = {
  '1.1': [
    { keywords: ['osi', 'osi model', 'layer 1', 'layer 2', 'layer 3', 'layer 4', 'layer 5', 'layer 6', 'layer 7',
      'physical layer', 'data link', 'network layer', 'transport layer', 'session layer', 'presentation layer', 'application layer',
      'which layer', 'which osi'], weight: 3 },
  ],
  '1.2': [
    { keywords: ['router', 'switch', 'firewall', 'ids', 'ips', 'intrusion detection', 'intrusion prevention',
      'load balancer', 'proxy', 'nas', 'san', 'storage area network', 'network-attached storage',
      'access point', 'wireless controller', 'cdn', 'content delivery',
      'vpn', 'qos', 'quality of service', 'ttl', 'time to live',
      'appliance', 'network appliance'], weight: 2 },
  ],
  '1.3': [
    { keywords: ['cloud', 'nfv', 'vpc', 'virtual private cloud', 'network security group', 'cloud gateway',
      'internet gateway', 'nat gateway', 'direct connect', 'saas', 'iaas', 'paas',
      'public cloud', 'private cloud', 'hybrid cloud', 'scalability', 'elasticity', 'multitenancy',
      'deployment model', 'service model'], weight: 3 },
  ],
  '1.4': [
    { keywords: ['port', 'tcp port', 'udp port', 'port 21', 'port 22', 'port 23', 'port 25', 'port 53', 'port 67', 'port 68',
      'port 69', 'port 80', 'port 123', 'port 161', 'port 162', 'port 389', 'port 443', 'port 445', 'port 514',
      'port 587', 'port 636', 'port 1433', 'port 3389', 'port 5060',
      'ftp', 'sftp', 'ssh', 'telnet', 'smtp', 'dns', 'dhcp', 'tftp', 'http', 'https', 'ntp', 'snmp',
      'ldap', 'ldaps', 'smb', 'syslog', 'smtps', 'sql server', 'rdp', 'sip',
      'icmp', 'tcp', 'udp', 'gre', 'ipsec', 'esp', 'ike',
      'unicast', 'multicast', 'anycast', 'broadcast', 'traffic type'], weight: 2 },
  ],
  '1.5': [
    { keywords: ['fiber', 'cable', 'cabling', 'single-mode', 'multimode', 'coaxial', 'twinaxial',
      'dac', 'direct attach copper', 'plenum', 'non-plenum',
      'connector', 'sc connector', 'lc connector', 'st connector', 'mpo', 'rj11', 'rj45', 'f-type', 'bnc',
      'transceiver', 'sfp', 'qsfp', 'fibre channel',
      '802.11', 'wireless standard', 'cellular', 'satellite',
      '802.3', 'ethernet standard', 'cable speed', 'cat5', 'cat6', 'cat 5', 'cat 6'], weight: 2 },
  ],
  '1.6': [
    { keywords: ['topology', 'mesh', 'star', 'hub and spoke', 'spine and leaf', 'point to point',
      'three-tier', 'hierarchical', 'core layer', 'distribution layer', 'access layer',
      'collapsed core', 'north-south', 'east-west', 'traffic flow'], weight: 3 },
  ],
  '1.7': [
    { keywords: ['subnet', 'subnetting', 'vlsm', 'cidr', 'ipv4', 'ip address', 'public ip', 'private ip',
      'apipa', 'rfc1918', 'loopback', 'localhost', 'class a', 'class b', 'class c', 'class d', 'class e',
      'subnet mask', 'network address', 'broadcast address', 'host address', 'supernet'], weight: 2 },
  ],
  '1.8': [
    { keywords: ['sdn', 'sd-wan', 'software-defined', 'zero-touch', 'vxlan',
      'zero trust', 'zta', 'sase', 'sse', 'infrastructure as code', 'iac',
      'automation', 'playbook', 'configuration drift', 'source control', 'version control',
      'ipv6', 'dual stack', 'tunneling', 'nat64', 'address exhaustion'], weight: 3 },
  ],
  '2.1': [
    { keywords: ['routing', 'static route', 'dynamic route', 'bgp', 'eigrp', 'ospf',
      'administrative distance', 'prefix length', 'metric', 'route selection',
      'nat', 'pat', 'port address translation', 'address translation',
      'fhrp', 'first hop redundancy', 'vip', 'virtual ip', 'subinterface'], weight: 2 },
  ],
  '2.2': [
    { keywords: ['vlan', 'switch virtual interface', 'svi', 'native vlan', 'voice vlan',
      '802.1q', 'tagging', 'trunk', 'link aggregation', 'lacp', 'etherchannel',
      'spanning tree', 'stp', 'rstp', 'mtu', 'jumbo frame',
      'duplex', 'half duplex', 'full duplex', 'speed', 'port configuration'], weight: 2 },
  ],
  '2.3': [
    { keywords: ['wireless', 'wifi', 'wi-fi', 'wlan', 'ssid', 'bssid', 'essid',
      'channel', 'channel width', 'non-overlapping', '802.11h',
      '2.4ghz', '5ghz', '6ghz', 'band steering', 'frequency',
      'wpa2', 'wpa3', 'psk', 'enterprise', 'captive portal', 'guest network',
      'antenna', 'omnidirectional', 'directional', 'autonomous', 'lightweight',
      'mesh network', 'ad hoc', 'infrastructure mode'], weight: 2 },
  ],
  '2.4': [
    { keywords: ['idf', 'mdf', 'intermediate distribution', 'main distribution',
      'rack', 'patch panel', 'fiber distribution panel',
      'ups', 'uninterruptible power', 'pdu', 'power distribution', 'power load', 'voltage',
      'humidity', 'fire suppression', 'temperature', 'environmental',
      'port-side exhaust', 'intake', 'physical installation'], weight: 2 },
  ],
  '3.1': [
    { keywords: ['documentation', 'diagram', 'rack diagram', 'cable map', 'network diagram',
      'asset inventory', 'ipam', 'sla', 'service-level agreement', 'wireless survey', 'heat map',
      'life cycle', 'eol', 'end-of-life', 'eos', 'end-of-support', 'decommission',
      'change management', 'configuration management', 'baseline configuration',
      'golden configuration', 'backup configuration', 'patch management', 'firmware'], weight: 2 },
  ],
  '3.2': [
    { keywords: ['monitoring', 'snmp trap', 'mib', 'community string', 'snmp v2c', 'snmp v3',
      'flow data', 'netflow', 'sflow', 'packet capture',
      'baseline metric', 'anomaly', 'alerting', 'notification',
      'log aggregation', 'syslog collector', 'siem',
      'api integration', 'port mirroring',
      'network discovery', 'traffic analysis', 'performance monitoring',
      'availability monitoring', 'configuration monitoring'], weight: 2 },
  ],
  '3.3': [
    { keywords: ['disaster recovery', 'rpo', 'rto', 'mttr', 'mtbf',
      'recovery point', 'recovery time', 'mean time to repair', 'mean time between failure',
      'cold site', 'warm site', 'hot site', 'dr site',
      'active-active', 'active-passive', 'high availability',
      'tabletop exercise', 'validation test', 'business continuity'], weight: 3 },
  ],
  '3.4': [
    { keywords: ['dhcp scope', 'dhcp reservation', 'lease time', 'dhcp relay', 'ip helper', 'dhcp exclusion',
      'slaac', 'stateless address',
      'dns record', 'dnssec', 'doh', 'dot', 'a record', 'aaaa record', 'cname', 'mx record',
      'txt record', 'ns record', 'ptr record',
      'forward zone', 'reverse zone', 'authoritative', 'non-authoritative',
      'primary dns', 'secondary dns', 'recursive',
      'hosts file', 'ntp', 'ptp', 'nts', 'precision time', 'network time security'], weight: 2 },
  ],
  '3.5': [
    { keywords: ['site-to-site vpn', 'client-to-site vpn', 'clientless', 'split tunnel', 'full tunnel',
      'ssh connection', 'gui', 'console', 'api', 'jump box', 'jump host',
      'in-band', 'out-of-band', 'management method', 'remote access', 'remote management'], weight: 2 },
  ],
  '4.1': [
    { keywords: ['encryption', 'data in transit', 'data at rest', 'certificate', 'pki', 'public key infrastructure',
      'self-signed', 'iam', 'identity and access', 'mfa', 'multifactor', 'sso', 'single sign-on',
      'radius', 'ldap', 'saml', 'tacacs', 'time-based authentication',
      'authorization', 'least privilege', 'role-based access', 'rbac', 'geofencing',
      'camera', 'lock', 'physical security',
      'honeypot', 'honeynet', 'deception',
      'risk', 'vulnerability', 'exploit', 'threat', 'cia triad',
      'confidentiality', 'integrity', 'availability',
      'audit', 'compliance', 'pci dss', 'gdpr', 'data locality',
      'network segmentation', 'iot', 'iiot', 'scada', 'ics', 'byod', 'guest network'], weight: 2 },
  ],
  '4.2': [
    { keywords: ['dos', 'ddos', 'denial of service', 'denial-of-service',
      'vlan hopping', 'mac flooding', 'arp poisoning', 'arp spoofing',
      'dns poisoning', 'dns spoofing', 'rogue', 'rogue device', 'rogue dhcp', 'rogue ap',
      'evil twin', 'on-path attack', 'man-in-the-middle',
      'social engineering', 'phishing', 'dumpster diving', 'shoulder surfing', 'tailgating',
      'malware', 'ransomware', 'virus', 'worm', 'trojan', 'attack', 'attacker'], weight: 2 },
  ],
  '4.3': [
    { keywords: ['hardening', 'disable unused', 'change default password', 'default credentials',
      'nac', 'network access control', 'port security', '802.1x', 'mac filtering',
      'key management',
      'acl', 'access control list', 'url filtering', 'content filtering',
      'trusted zone', 'untrusted zone', 'screened subnet', 'dmz'], weight: 2 },
  ],
  '5.1': [
    { keywords: ['troubleshooting methodology', 'identify the problem', 'gather information',
      'question users', 'identify symptoms', 'determine if anything has changed',
      'duplicate the problem', 'establish a theory', 'probable cause',
      'top-to-bottom', 'bottom-to-top', 'divide and conquer',
      'test the theory', 'implement the solution', 'verify full system',
      'document findings', 'preventive measures', 'plan of action'], weight: 3 },
  ],
  '5.2': [
    { keywords: ['cable issue', 'incorrect cable', 'signal degradation', 'crosstalk',
      'interference', 'attenuation', 'improper termination', 'tx rx', 'transposed',
      'crc', 'cyclic redundancy', 'runt', 'giant', 'drop',
      'port status', 'error disabled', 'administratively down', 'suspended',
      'poe', 'power over ethernet', 'power budget', 'transceiver mismatch',
      'signal strength', 'cable tester', 'physical interface'], weight: 2 },
  ],
  '5.3': [
    { keywords: ['switching issue', 'stp issue', 'network loop', 'root bridge', 'port role', 'port state',
      'incorrect vlan', 'vlan assignment',
      'routing table', 'default route', 'route issue',
      'address pool exhaustion', 'incorrect default gateway', 'incorrect ip address',
      'duplicate ip', 'incorrect subnet mask', 'ip conflict'], weight: 2 },
  ],
  '5.4': [
    { keywords: ['congestion', 'contention', 'bottleneck', 'bandwidth', 'throughput',
      'latency', 'packet loss', 'jitter',
      'channel overlap', 'wireless interference', 'signal loss', 'insufficient coverage',
      'client disassociation', 'roaming misconfiguration', 'performance issue'], weight: 2 },
  ],
  '5.5': [
    { keywords: ['protocol analyzer', 'wireshark', 'packet analyzer',
      'ping', 'traceroute', 'tracert', 'nslookup', 'tcpdump', 'dig', 'netstat',
      'ipconfig', 'ifconfig', 'ip command', 'arp command', 'nmap',
      'lldp', 'cdp', 'speed test',
      'toner', 'cable tester', 'tap', 'wi-fi analyzer', 'visual fault locator',
      'show mac-address-table', 'show route', 'show interface', 'show config',
      'show arp', 'show vlan', 'show power', 'command line tool'], weight: 2 },
  ],
}

// ── Classifier ──────────────────────────────────────────────────────
interface QuestionData {
  id: string
  question: string
  choices: string[]
  explanation: string
  topic: string
  [key: string]: unknown
}

function classifyQuestion(q: QuestionData): string {
  const text = `${q.question} ${q.choices.join(' ')} ${q.explanation}`.toLowerCase()
  
  let bestTopic = q.topic // fallback to existing
  let bestScore = 0

  for (const [topicId, keywordGroups] of Object.entries(topicKeywords)) {
    let score = 0
    for (const group of keywordGroups) {
      const weight = group.weight ?? 1
      for (const kw of group.keywords) {
        // Count occurrences
        const regex = new RegExp(kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi')
        const matches = text.match(regex)
        if (matches) {
          score += matches.length * weight
        }
      }
    }
    if (score > bestScore) {
      bestScore = score
      bestTopic = topicId
    }
  }

  return bestTopic
}

// ── Main ────────────────────────────────────────────────────────────
function main() {
  const jsonPath = join(__dirname, '..', 'src', 'data', 'pdf-questions.json')
  const questions: QuestionData[] = JSON.parse(readFileSync(jsonPath, 'utf-8'))

  console.log(`Classifying ${questions.length} questions...\n`)

  const topicCounts: Record<string, number> = {}
  const unclassified: string[] = []

  for (const q of questions) {
    const newTopic = classifyQuestion(q)
    q.topic = newTopic
    topicCounts[newTopic] = (topicCounts[newTopic] ?? 0) + 1
  }

  // Check for questions still at domain level
  for (const q of questions) {
    if (q.topic.endsWith('.0')) {
      unclassified.push(q.id)
    }
  }

  console.log('=== Classification Results ===')
  for (const [topic, count] of Object.entries(topicCounts).sort()) {
    console.log(`  ${topic}: ${count} questions`)
  }
  console.log(`\nUnclassified (still at domain level): ${unclassified.length}`)

  // Write classified JSON
  writeFileSync(jsonPath, JSON.stringify(questions, null, 2))
  console.log(`\nUpdated ${jsonPath}`)

  // Generate TypeScript
  const tsPath = join(__dirname, '..', 'src', 'data', 'pdf-questions.ts')
  const tsContent = `// Auto-generated from PDF dumps — ${new Date().toISOString().split('T')[0]}
// ${questions.length} unique questions from 10 PDFs, classified by N10-009 objectives
import type { Question } from '../types'

export const pdfQuestions: Question[] = ${JSON.stringify(
    questions.map(({ source, ...rest }) => rest),
    null,
    2
  ).replace(/"(\w+)":/g, '$1:')}
`
  writeFileSync(tsPath, tsContent)
  console.log(`Updated ${tsPath}`)
}

main()
