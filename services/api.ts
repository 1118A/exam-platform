import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Helper check for mock mode
export const isMockMode = () => {
  if (typeof window !== 'undefined') {
    return !process.env.NEXT_PUBLIC_API_URL || localStorage.getItem('use_mock') === 'true';
  }
  return true;
};

// Seed initial data helper for mocks
export const seedMockData = () => {
  if (typeof window === 'undefined') return;

  if (!localStorage.getItem('mock_exams')) {
    const mockExams = [
      {
        id: 'exam-1',
        title: 'React Fundamentals & Architecture',
        description: 'Test your understanding of React hooks, fiber architecture, reconciler, and state management strategies.',
        topic: 'React',
        difficulty: 'medium',
        questionCount: 5,
        timeLimit: 10,
        createdAt: new Date().toISOString(),
      },
      {
        id: 'exam-2',
        title: 'TypeScript Advanced Types & Compiler Options',
        description: 'Covers mapped types, conditional types, template literal types, variance, and tsconfig settings.',
        topic: 'TypeScript',
        difficulty: 'hard',
        questionCount: 5,
        timeLimit: 15,
        createdAt: new Date().toISOString(),
      },
      {
        id: 'exam-3',
        title: 'HTML5 Semantic Web & Basic CSS Layouts',
        description: 'Simple test covering structural semantic elements, flexbox, grid, and accessibility essentials.',
        topic: 'HTML & CSS',
        difficulty: 'easy',
        questionCount: 5,
        timeLimit: 5,
        createdAt: new Date().toISOString(),
      }
    ];
    localStorage.setItem('mock_exams', JSON.stringify(mockExams));
  }

  if (!localStorage.getItem('mock_questions')) {
    const mockQuestions = {
      'exam-1': [
        {
          id: 'q1-1',
          text: 'What is the purpose of React Fiber?',
          type: 'multiple-choice',
          options: [
            'To direct standard DOM rendering faster than CSS animations',
            'To enable incremental rendering of the virtual DOM and pause/resume work',
            'To manage server side API request caches automatically',
            'To compile React components directly to machine assembly instructions'
          ],
          correctAnswer: 'To enable incremental rendering of the virtual DOM and pause/resume work',
          explanation: 'React Fiber is the reconciliation engine in React. Its main goal is to enable incremental rendering, which means split rendering work into chunks and spread it over multiple frames.'
        },
        {
          id: 'q1-2',
          text: 'Which hook should be used to perform side effects synchronously after all DOM mutations?',
          type: 'multiple-choice',
          options: [
            'useEffect',
            'useInsertionEffect',
            'useLayoutEffect',
            'useSyncExternalStore'
          ],
          correctAnswer: 'useLayoutEffect',
          explanation: 'useLayoutEffect fires synchronously after all DOM mutations but before the browser paints. Use it to read layout from the DOM and synchronously re-render.'
        },
        {
          id: 'q1-3',
          text: 'True or False: React 19 Server Components can directly use state hooks like useState.',
          type: 'true-false',
          options: ['True', 'False'],
          correctAnswer: 'False',
          explanation: 'React Server Components do not have access to client-side interactivity, meaning state hook functions like useState and useEffect cannot be declared directly in them.'
        },
        {
          id: 'q1-4',
          text: 'What is the default value of dynamic state when using useTransition?',
          type: 'multiple-choice',
          options: [
            'isPending is true initially',
            'isPending is false initially',
            'isPending is null initially',
            'isPending depends on network speed'
          ],
          correctAnswer: 'isPending is false initially',
          explanation: 'useTransition returns [isPending, startTransition]. isPending starts as false, and is set to true during active transitions.'
        },
        {
          id: 'q1-5',
          text: 'What hook is recommended in React 19 for reading promises or Context values conditionally?',
          type: 'multiple-choice',
          options: ['useContext', 'use', 'useMemo', 'useDeferredValue'],
          correctAnswer: 'use',
          explanation: 'React 19 introduces the `use` API which allows reading Promise or Context conditionally inside loops and early return structures.'
        }
      ],
      'exam-2': [
        {
          id: 'q2-1',
          text: 'Which utility type is used to construct a type with all properties of Type set to optional?',
          type: 'multiple-choice',
          options: ['Required<Type>', 'Readonly<Type>', 'Partial<Type>', 'Pick<Type, Keys>'],
          correctAnswer: 'Partial<Type>',
          explanation: 'Partial<Type> constructs a type with all properties of Type set to optional. This utility returns a type that represents all subsets of a given type.'
        },
        {
          id: 'q2-2',
          text: 'What does the "infer" keyword do in TypeScript conditional types?',
          type: 'multiple-choice',
          options: [
            'Tells the compiler to guess any variable type automatically',
            'Introduces a new generic type variable to be inferred within the true branch of a conditional type',
            'Enforces runtime dynamic typing for values',
            'Compiles TS files to JS without type warnings'
          ],
          correctAnswer: 'Introduces a new generic type variable to be inferred within the true branch of a conditional type',
          explanation: 'The `infer` keyword lets you declare a type variable inside the conditional part of a type definition, which TS extracts and uses dynamically.'
        },
        {
          id: 'q2-3',
          text: 'True or False: Using the "strictNullChecks" compiler option forces all types to implicitly contain undefined.',
          type: 'true-false',
          options: ['True', 'False'],
          correctAnswer: 'False',
          explanation: 'strictNullChecks does the opposite: it separates null and undefined into their own distinct types, requiring explicit unions if a value can be null/undefined.'
        },
        {
          id: 'q2-4',
          text: 'What is the result of using keyof any in TypeScript?',
          type: 'multiple-choice',
          options: [
            'string | number | symbol',
            'never',
            'any',
            'object'
          ],
          correctAnswer: 'string | number | symbol',
          explanation: 'The keys of `any` can be any valid property key (string, number, or symbol).'
        },
        {
          id: 'q2-5',
          text: 'Which TypeScript flag prevents declaring variables that are never read/used?',
          type: 'multiple-choice',
          options: ['noImplicitAny', 'noUnusedLocals', 'strictPropertyInitialization', 'skipLibCheck'],
          correctAnswer: 'noUnusedLocals',
          explanation: 'noUnusedLocals reports errors on local variables that are declared but never used in the program.'
        }
      ],
      'exam-3': [
        {
          id: 'q3-1',
          text: 'Which HTML5 tag is most appropriate for a side pane containing content indirectly related to the main article?',
          type: 'multiple-choice',
          options: ['<sidebar>', '<section>', '<aside>', '<div>'],
          correctAnswer: '<aside>',
          explanation: 'The <aside> element represents a portion of a document whose content is only indirectly related to the document\'s main content.'
        },
        {
          id: 'q3-2',
          text: 'Which CSS flexbox property controls how a flex item shrinks relative to other items when space is limited?',
          type: 'multiple-choice',
          options: ['flex-grow', 'flex-shrink', 'flex-basis', 'align-self'],
          correctAnswer: 'flex-shrink',
          explanation: 'flex-shrink defines the ability for a flex item to shrink if necessary. It takes a unitless value representing proportion.'
        },
        {
          id: 'q3-3',
          text: 'True or False: The alt attribute is optional for <img> elements and can always be safely omitted.',
          type: 'true-false',
          options: ['True', 'False'],
          correctAnswer: 'False',
          explanation: 'The alt attribute is critical for screen readers and accessibility. For decorative images, an empty alt string (alt="") should be provided, but it should not be omitted.'
        },
        {
          id: 'q3-4',
          text: 'What is the default display value of a <span> tag?',
          type: 'multiple-choice',
          options: ['block', 'inline', 'inline-block', 'flex'],
          correctAnswer: 'inline',
          explanation: 'A <span> element is an inline element by default, taking up only as much width as its content.'
        },
        {
          id: 'q3-5',
          text: 'Which selector represents a state when a user clicks on or activates an HTML link/button?',
          type: 'multiple-choice',
          options: [':hover', ':focus', ':active', ':visited'],
          correctAnswer: ':active',
          explanation: 'The :active pseudo-class matches when an element is being activated by the user, such as clicked with a mouse button or tapped.'
        }
      ]
    };
    localStorage.setItem('mock_questions', JSON.stringify(mockQuestions));
  }

  if (!localStorage.getItem('mock_results')) {
    localStorage.setItem('mock_results', JSON.stringify([]));
  }
};
