
import { streamlinedApi } from './streamlinedApi';
import { sessionMemory } from './sessionMemory';

interface CodeGenerationRequest {
  prompt: string;
  projectType?: 'web_app' | 'api' | 'component' | 'utility' | 'full_stack';
  technologies?: string[];
  complexity?: 'simple' | 'moderate' | 'complex';
  sessionId?: string;
}

interface GeneratedFile {
  path: string;
  content: string;
  language: string;
  description: string;
  size: number;
}

interface CodeGenerationResult {
  success: boolean;
  files: GeneratedFile[];
  projectStructure: string;
  setupInstructions: string;
  technologies: string[];
  estimatedTime: string;
  nextSteps: string[];
  errors?: string[];
}

class CodeGenerationService {
  async generateProject(request: CodeGenerationRequest): Promise<CodeGenerationResult> {
    console.log('💻 Starting optimized code generation');
    
    try {
      // Analyze the prompt for better understanding
      const analysis = this.analyzePrompt(request.prompt);
      
      // Get user context for personalization
      const userContext = request.sessionId ? 
        sessionMemory.getSessionContext(request.sessionId) : null;

      // Enhance the prompt with context and structure
      const enhancedPrompt = this.enhancePrompt(request, analysis, userContext);
      
      // Generate code using the streamlined API
      const response = await streamlinedApi.generateCode(enhancedPrompt, request.sessionId);
      
      // Process and structure the response
      const result = this.processGenerationResponse(response, analysis);
      
      // Store the generation in memory for future reference
      if (request.sessionId && result.success) {
        sessionMemory.addConversation(
          request.sessionId,
          request.prompt,
          `Generated ${result.files.length} files for ${analysis.projectName}`,
          {
            codeGenerated: true,
            technologies: result.technologies,
            complexity: request.complexity || analysis.complexity
          }
        );

        // Update project context
        sessionMemory.updateProjectContext(
          request.sessionId,
          analysis.projectName,
          result.technologies,
          result.files.map(f => f.path)
        );
      }
      
      return result;
      
    } catch (error) {
      console.error('❌ Code generation failed:', error);
      
      return {
        success: false,
        files: [],
        projectStructure: '',
        setupInstructions: '',
        technologies: [],
        estimatedTime: '',
        nextSteps: [],
        errors: [error instanceof Error ? error.message : 'Unknown error occurred']
      };
    }
  }

  private analyzePrompt(prompt: string): {
    projectName: string;
    projectType: 'web_app' | 'api' | 'component' | 'utility' | 'full_stack';
    technologies: string[];
    complexity: 'simple' | 'moderate' | 'complex';
    features: string[];
    estimatedFiles: number;
  } {
    const lowerPrompt = prompt.toLowerCase();
    
    // Extract project name
    const projectName = this.extractProjectName(prompt);
    
    // Determine project type
    let projectType: 'web_app' | 'api' | 'component' | 'utility' | 'full_stack' = 'web_app';
    
    if (lowerPrompt.includes('api') || lowerPrompt.includes('backend') || lowerPrompt.includes('server')) {
      projectType = 'api';
    } else if (lowerPrompt.includes('component') && !lowerPrompt.includes('app')) {
      projectType = 'component';
    } else if (lowerPrompt.includes('utility') || lowerPrompt.includes('function') || lowerPrompt.includes('helper')) {
      projectType = 'utility';
    } else if (lowerPrompt.includes('full stack') || lowerPrompt.includes('fullstack')) {
      projectType = 'full_stack';
    }
    
    // Identify technologies
    const technologies = this.identifyTechnologies(prompt);
    
    // Determine complexity
    const complexity = this.determineComplexity(prompt);
    
    // Extract features
    const features = this.extractFeatures(prompt);
    
    // Estimate number of files
    const estimatedFiles = this.estimateFileCount(projectType, complexity, features.length);
    
    return {
      projectName,
      projectType,
      technologies,
      complexity,
      features,
      estimatedFiles
    };
  }

  private extractProjectName(prompt: string): string {
    // Look for patterns like "create a [name]" or "build a [name]"
    const patterns = [
      /(?:create|build|develop|make)\s+(?:a|an)?\s+([a-zA-Z][a-zA-Z0-9\s]{2,20}?)(?:\s+(?:app|application|website|system))/i,
      /(?:project|app|application)\s+(?:called|named)\s+([a-zA-Z][a-zA-Z0-9\s]{2,20})/i,
      /([a-zA-Z][a-zA-Z0-9\s]{2,20}?)\s+(?:app|application|website|system|project)/i
    ];
    
    for (const pattern of patterns) {
      const match = prompt.match(pattern);
      if (match && match[1]) {
        return match[1].trim().toLowerCase().replace(/\s+/g, '_');
      }
    }
    
    // Fallback to a generic name
    return 'my_project';
  }

  private identifyTechnologies(prompt: string): string[] {
    const techMap = {
      'react': ['react', 'jsx', 'tsx'],
      'vue': ['vue', 'vue.js'],
      'angular': ['angular', 'ng'],
      'typescript': ['typescript', 'ts'],
      'javascript': ['javascript', 'js'],
      'python': ['python', 'py'],
      'node': ['node', 'nodejs', 'node.js'],
      'express': ['express', 'expressjs'],
      'django': ['django'],
      'flask': ['flask'],
      'tailwind': ['tailwind', 'tailwindcss'],
      'css': ['css', 'styling'],
      'html': ['html'],
      'api': ['api', 'rest', 'restful'],
      'database': ['database', 'db', 'sql', 'mongodb', 'postgresql']
    };
    
    const lowerPrompt = prompt.toLowerCase();
    const technologies: string[] = [];
    
    Object.entries(techMap).forEach(([tech, keywords]) => {
      if (keywords.some(keyword => lowerPrompt.includes(keyword))) {
        technologies.push(tech);
      }
    });
    
    // Default technologies for web projects
    if (technologies.length === 0) {
      technologies.push('react', 'typescript', 'tailwind');
    }
    
    return technologies;
  }

  private determineComplexity(prompt: string): 'simple' | 'moderate' | 'complex' {
    const lowerPrompt = prompt.toLowerCase();
    
    const complexKeywords = [
      'enterprise', 'scalable', 'microservices', 'advanced', 'production',
      'authentication', 'authorization', 'database', 'deployment', 'testing',
      'multiple', 'integration', 'api', 'backend', 'full stack'
    ];
    
    const simpleKeywords = [
      'simple', 'basic', 'quick', 'small', 'minimal', 'prototype',
      'demo', 'example', 'single page', 'static'
    ];
    
    const complexCount = complexKeywords.filter(keyword => lowerPrompt.includes(keyword)).length;
    const simpleCount = simpleKeywords.filter(keyword => lowerPrompt.includes(keyword)).length;
    
    if (complexCount >= 3 || lowerPrompt.length > 500) {
      return 'complex';
    } else if (simpleCount >= 2 || lowerPrompt.length < 100) {
      return 'simple';
    } else {
      return 'moderate';
    }
  }

  private extractFeatures(prompt: string): string[] {
    const featureKeywords = [
      'login', 'signup', 'authentication', 'auth',
      'dashboard', 'profile', 'settings',
      'search', 'filter', 'sort',
      'upload', 'download', 'file',
      'chat', 'messaging', 'comments',
      'payment', 'billing', 'subscription',
      'notification', 'email', 'sms',
      'analytics', 'charts', 'graphs',
      'admin', 'management', 'crud',
      'responsive', 'mobile', 'desktop'
    ];
    
    const lowerPrompt = prompt.toLowerCase();
    return featureKeywords.filter(feature => lowerPrompt.includes(feature));
  }

  private estimateFileCount(
    projectType: string, 
    complexity: string, 
    featureCount: number
  ): number {
    const baseFiles = {
      'component': 2,
      'utility': 3,
      'web_app': 8,
      'api': 6,
      'full_stack': 15
    };
    
    const complexityMultiplier = {
      'simple': 1,
      'moderate': 1.5,
      'complex': 2.5
    };
    
    const base = baseFiles[projectType as keyof typeof baseFiles] || 8;
    const multiplier = complexityMultiplier[complexity as keyof typeof complexityMultiplier] || 1.5;
    const featureBonus = Math.floor(featureCount * 0.5);
    
    return Math.round(base * multiplier + featureBonus);
  }

  private enhancePrompt(
    request: CodeGenerationRequest,
    analysis: ReturnType<typeof this.analyzePrompt>,
    userContext: any
  ): string {
    const parts = [
      `Create a ${analysis.complexity} ${analysis.projectType.replace('_', ' ')} project called "${analysis.projectName}".`,
      '',
      `Original Request: ${request.prompt}`,
      '',
      'Requirements:',
      `- Project Type: ${analysis.projectType.replace('_', ' ')}`,
      `- Technologies: ${analysis.technologies.join(', ')}`,
      `- Complexity Level: ${analysis.complexity}`,
      `- Estimated Files: ~${analysis.estimatedFiles}`,
    ];

    if (analysis.features.length > 0) {
      parts.push(`- Key Features: ${analysis.features.join(', ')}`);
    }

    if (userContext?.userPreferences) {
      parts.push('', 'User Preferences:');
      parts.push(`- Preferred Style: ${userContext.userPreferences.responseStyle}`);
      parts.push(`- Experience Level: ${userContext.userPreferences.preferredComplexity}`);
      
      if (userContext.userPreferences.favoriteTopics.length > 0) {
        parts.push(`- Familiar Technologies: ${userContext.userPreferences.favoriteTopics.join(', ')}`);
      }
    }

    parts.push('', 'Please provide:');
    parts.push('1. Complete, production-ready code files');
    parts.push('2. Clear project structure');
    parts.push('3. Detailed setup instructions');
    parts.push('4. Best practices and modern patterns');
    parts.push('5. Proper error handling and validation');

    return parts.join('\n');
  }

  private processGenerationResponse(
    response: any,
    analysis: ReturnType<typeof this.analyzePrompt>
  ): CodeGenerationResult {
    const files: GeneratedFile[] = [];
    
    // Process generated files
    if (response.files && Array.isArray(response.files)) {
      response.files.forEach((file: any) => {
        files.push({
          path: file.path || 'unknown.txt',
          content: file.content || '',
          language: file.language || 'text',
          description: file.description || 'Generated file',
          size: file.content ? file.content.split('\n').length : 0
        });
      });
    }

    // Extract technologies from response
    const technologies = analysis.technologies;
    if (response.technologies) {
      technologies.push(...response.technologies);
    }

    return {
      success: files.length > 0,
      files,
      projectStructure: response.projectStructure || this.generateDefaultStructure(files),
      setupInstructions: response.setupInstructions || this.generateDefaultSetup(analysis),
      technologies: [...new Set(technologies)], // Remove duplicates
      estimatedTime: this.estimateCompletionTime(analysis.complexity, files.length),
      nextSteps: this.generateNextSteps(analysis),
      errors: []
    };
  }

  private generateDefaultStructure(files: GeneratedFile[]): string {
    const structure = ['Project Structure:', ''];
    
    const sortedFiles = files.sort((a, b) => a.path.localeCompare(b.path));
    
    sortedFiles.forEach(file => {
      const depth = (file.path.match(/\//g) || []).length;
      const indent = '  '.repeat(depth);
      const fileName = file.path.split('/').pop() || file.path;
      structure.push(`${indent}├── ${fileName}`);
    });
    
    return structure.join('\n');
  }

  private generateDefaultSetup(analysis: ReturnType<typeof this.analyzePrompt>): string {
    const steps = [
      '# Setup Instructions',
      '',
      '1. **Install Dependencies**',
      '   ```bash',
      '   npm install',
      '   ```',
      '',
      '2. **Start Development Server**',
      '   ```bash',
      '   npm run dev',
      '   ```',
      '',
      '3. **Open Browser**',
      '   Navigate to `http://localhost:5173`',
      ''
    ];

    if (analysis.technologies.includes('typescript')) {
      steps.push('4. **TypeScript Setup**');
      steps.push('   TypeScript is already configured and ready to use.');
      steps.push('');
    }

    if (analysis.technologies.includes('tailwind')) {
      steps.push('5. **Tailwind CSS**');
      steps.push('   Tailwind CSS is configured and ready for styling.');
      steps.push('');
    }

    return steps.join('\n');
  }

  private estimateCompletionTime(complexity: string, fileCount: number): string {
    const baseMinutes = {
      'simple': 15,
      'moderate': 30,
      'complex': 60
    };

    const base = baseMinutes[complexity as keyof typeof baseMinutes] || 30;
    const additional = Math.floor(fileCount * 2);
    const total = base + additional;

    if (total < 60) {
      return `${total} minutes`;
    } else {
      const hours = Math.floor(total / 60);
      const minutes = total % 60;
      return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
    }
  }

  private generateNextSteps(analysis: ReturnType<typeof this.analyzePrompt>): string[] {
    const steps = [
      '🚀 Run the development server',
      '🎨 Customize the styling and components',
      '🧪 Test the functionality'
    ];

    if (analysis.complexity !== 'simple') {
      steps.push('🔒 Add authentication if needed');
      steps.push('📊 Implement additional features');
    }

    if (analysis.projectType === 'web_app' || analysis.projectType === 'full_stack') {
      steps.push('🌐 Deploy to your preferred platform');
    }

    steps.push('📚 Read the documentation for advanced usage');

    return steps;
  }
}

export const codeGenerationService = new CodeGenerationService();
export default codeGenerationService;
