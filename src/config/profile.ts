import { TELUGU_QUOTES, type TeluguQuote } from '../data/teluguQuotes';

export interface ProfileCertificate {
  id: string;
  title: string;
  filename: string;
  issuer: string;
  accent: string;
}

export interface ProfileConfig {
  appName: string;
  appSubtitle: string;
  name: string;
  greetingName: string;
  email: string;
  location: string;
  education: string;
  githubUsername: string;
  github: string;
  linkedin: string;
  resumePath: string;
  skills: string[];
  highlightedProject: {
    title: string;
    subtitle: string;
    description: string;
  };
  certificates: ProfileCertificate[];
  dailyQuotes: TeluguQuote[];
}

export const PROFILE: ProfileConfig = {
  appName: 'సంచిక',
  appSubtitle: 'Sanchika',
  name: 'Kishore Reddy',
  greetingName: 'Kishore',
  email: 'dkreddy2025@gmail.com',
  location: 'Hyderabad, India',
  education:
    'B.E. in Electronics & Communication Engineering (ECE), Vasavi College of Engineering, Hyderabad (2026)',
  githubUsername: 'dkreddy2025',
  github: 'https://github.com/dkreddy2025',
  linkedin: 'https://linkedin.com/in/kishorereddy945',
  resumePath: '/resume.pdf',
  skills: [
    'Python',
    'HTML',
    'CSS',
    'MySQL',
    'Data Structures & Algorithms (DSA)',
    'Java',
    'Spring Boot',
    'REST APIs',
    'Git & GitHub',
  ],
  highlightedProject: {
    title: 'iNeural-SINDy (Python)',
    subtitle: 'Scientific Machine Learning · Research Build',
    description:
      'Sparse Identification of Nonlinear Dynamics using neural networks, automatic differentiation, and integral loss.',
  },
  certificates: [
    {
      id: 'cert_static',
      title: 'Static Website',
      filename: '1)Satic website.pdf',
      issuer: 'Web Development',
      accent: '#64748b',
    },
    {
      id: 'cert_responsive',
      title: 'Responsive Website',
      filename: '2)Responsive website.pdf',
      issuer: 'Web Development',
      accent: '#475569',
    },
    {
      id: 'cert_db',
      title: 'Database',
      filename: 'DATABASE.pdf',
      issuer: 'Databases & SQL',
      accent: '#5b8a8a',
    },
    {
      id: 'cert_nasscom_ccbp',
      title: 'NASSCOM CCBP 4.0 Gold',
      filename: 'NASSCOM_CCBP4.0_Gold.pdf',
      issuer: 'NASSCOM Gold',
      accent: '#b08a4f',
    },
    {
      id: 'cert_nasscom_genai',
      title: 'NASSCOM GenAI Gold',
      filename: 'NASSCOM_GenAI_Gold.pdf',
      issuer: 'NASSCOM Gold',
      accent: '#7c6fa0',
    },
    {
      id: 'cert_nasscom_python',
      title: 'NASSCOM Python Gold',
      filename: 'NASSCOM_Python_Gold.pdf',
      issuer: 'NASSCOM Gold',
      accent: '#a68b5b',
    },
    {
      id: 'cert_nxtwave_dev',
      title: 'NxtWave Developer Foundations',
      filename: 'NxtWave_DeveloperFoundations.pdf',
      issuer: 'NxtWave',
      accent: '#7d6b80',
    },
    {
      id: 'cert_nxtwave_python',
      title: 'NxtWave Python',
      filename: 'NxtWave_Python.pdf',
      issuer: 'NxtWave',
      accent: '#5a8f7b',
    },
  ],
  dailyQuotes: TELUGU_QUOTES,
};
