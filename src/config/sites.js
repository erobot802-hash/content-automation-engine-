// Site Configuration for Multi-Site Content Engine

export const SITES = {
  webmcpguide: {
    name: 'WebMCPGuide',
    domain: 'webmcpguide.com',
    description: 'Technical MCP and AI agent development content',
    contentStyle: 'technical_authority',
    targetAudience: 'developers, AI engineers, technical decision makers',
    
    // Monitoring Sources
    monitors: [
      {
        type: 'github',
        repos: [
          'modelcontextprotocol/python-sdk',
          'modelcontextprotocol/typescript-sdk', 
          'anthropics/anthropic-sdk-python',
          'anthropics/anthropic-sdk-typescript'
        ]
      },
      {
        type: 'reddit',
        subreddits: ['MachineLearning', 'artificial', 'ArtificialIntelligence', 'LocalLLaMA']
      },
      {
        type: 'hackernews',
        keywords: ['MCP', 'model context protocol', 'AI agents', 'Claude', 'Anthropic']
      },
      {
        type: 'rss',
        feeds: [
          'https://anthropic.com/news/rss',
          'https://openai.com/blog/rss.xml'
        ]
      }
    ],
    
    // Content Templates
    contentTypes: [
      'technical_tutorials',
      'framework_comparisons', 
      'implementation_guides',
      'performance_analysis',
      'integration_guides'
    ],
    
    // SEO Keywords
    primaryKeywords: [
      'MCP development',
      'Model Context Protocol',
      'AI agent development',
      'Claude integration',
      'production MCP deployment'
    ]
  },

  realreviews: {
    name: 'RealReviews360',
    domain: 'realreviews360.com', 
    description: 'Micro-business software reviews and comparisons',
    contentStyle: 'business_narrative',
    targetAudience: 'micro-business owners, solopreneurs, small teams',
    
    // Monitoring Sources
    monitors: [
      {
        type: 'producthunt',
        categories: ['productivity', 'developer-tools', 'saas', 'business-tools']
      },
      {
        type: 'reddit',
        subreddits: ['smallbusiness', 'entrepreneur', 'solopreneur', 'Microentrepreneurs']
      },
      {
        type: 'google_trends',
        keywords: ['small business software', 'micro business tools', 'solopreneur apps']
      },
      {
        type: 'rss',
        feeds: [
          'https://techcrunch.com/category/saas/feed/',
          'https://www.producthunt.com/feed'
        ]
      }
    ],
    
    // Content Templates  
    contentTypes: [
      'software_comparisons',
      'buying_guides',
      'micro_business_case_studies', 
      'cost_analysis',
      'workflow_optimization'
    ],
    
    // SEO Keywords
    primaryKeywords: [
      'micro business software',
      'small business tools',
      'solopreneur software',
      '1-5 employee business tools',
      'micro business reviews'
    ]
  },

  tankremovers: {
    name: 'TankRemovers',
    domain: 'tankremovers.com',
    description: 'Homeowner education about oil tank removal and environmental issues',
    contentStyle: 'homeowner_education',
    targetAudience: 'homeowners, real estate agents, property buyers',
    
    // Monitoring Sources
    monitors: [
      {
        type: 'reddit', 
        subreddits: ['RealEstate', 'homeowners', 'HomeImprovement', 'legaladvice']
      },
      {
        type: 'forums',
        urls: [
          'https://www.city-data.com/forum/real-estate/',
          'https://www.realtor.com/advice/'
        ]
      },
      {
        type: 'google_trends',
        keywords: ['oil tank removal', 'underground tank', 'home inspection', 'tank sweep']
      },
      {
        type: 'seasonal',
        triggers: ['home_buying_season', 'inspection_season', 'heating_season']
      }
    ],
    
    // Content Templates
    contentTypes: [
      'homeowner_education',
      'cost_guides',
      'legal_requirements',
      'inspection_guides', 
      'contractor_selection'
    ],
    
    // SEO Keywords
    primaryKeywords: [
      'oil tank removal cost',
      'underground tank inspection',
      'home oil tank',
      'tank sweep inspection',
      'oil tank contractors'
    ]
  }
};

// Content Generation Settings
export const CONTENT_CONFIG = {
  // Authority Narrative Framework Settings
  frameworks: {
    technical_authority: {
      structure: 'problem_solution_implementation',
      tone: 'authoritative_technical',
      length: '2000-4000 words',
      includeCode: true,
      includeDefinitions: true
    },
    business_narrative: {
      structure: 'story_framework_application', 
      tone: 'professional_accessible',
      length: '1500-3000 words',
      includeStories: true,
      includeCaseStudies: true
    },
    homeowner_education: {
      structure: 'problem_explanation_solution',
      tone: 'helpful_educational', 
      length: '1000-2500 words',
      includeStories: true,
      includeCostAnalysis: true
    }
  },
  
  // Publishing Schedule
  schedule: {
    webmcpguide: '2-3 articles per week',
    realreviews: '1-2 articles per week', 
    tankremovers: '1 article per week'
  },
  
  // Quality Gates
  qualityChecks: {
    minWordCount: 1000,
    maxWordCount: 5000,
    requireTLDR: true,
    requireDefinitions: true,
    requireSources: true,
    plagiarismCheck: true
  }
};