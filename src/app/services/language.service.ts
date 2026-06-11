import { Injectable, signal, effect, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export type Language = 'en' | 'fr';

@Injectable({
  providedIn: 'root'
})
export class LanguageService {
  
  currentLang = signal<Language>('en');
  private isBrowser: boolean;

  private translations: Record<Language, any> = {
    en: {
      NAV: {
        HOME: 'Home',
        COURSES: 'Courses',
        MY_COURSES: 'My Courses',
        TRY_IT: 'Try It',
        PROFILE: 'My Profile',
        LOGOUT: 'Logout',
        LOGIN: 'Log In',
        SIGNUP: 'Get Started'
      },
      HOME: {
        HERO_TITLE: 'Master the Skills for the Future',
        HERO_SUBTITLE: "Join the world's most advanced learning platform for developers and data scientists.",
        SEARCH_PLACEHOLDER: 'What do you want to learn?',
        SEARCH_BTN: 'Search'
      },
      TRY_IT: {
        TITLE: 'Interactive Sandbox',
        SUBTITLE: 'Try HTML, CSS, and JavaScript instantly.',
        DESC: 'Use the live editor below to experiment with code and preview your result immediately.',
        RUN: 'Run Code'
      },
      CATALOG: {
        TITLE: 'Master the skills of the future.',
        SUBTITLE: 'Explore over 1,000+ technical courses designed by industry experts.',
        SEARCH: 'Search Courses',
        CATEGORY: 'Category',
        LEVEL: 'Level',
        DURATION: 'Duration',
        TRENDING: 'Trending Courses',
        VIEW_ALL: 'View all documentation',
        EMPTY: 'No courses match your filters',
        EMPTY_DESC: 'Try a different keyword, category, or level.'
      },
      COURSE: {
        SYLLABUS: 'Course Syllabus',
        SUBTITLE: 'A step-by-step path to mastery',
        FREE_PREVIEW: 'Free Preview',
        LOCKED: 'Locked',
        WATCH_PREVIEW: 'Watch Preview',
        ENROLL: 'Enroll in Course',
        RESUME: 'Resume Learning',
        COMPLETE: 'Complete',
        JOIN_FREE: 'Join for Free',
        SIGN_IN_ACCESS: 'Sign in to Access',
        READY_START: 'Ready to start?',
        WELCOME_BACK: 'Welcome Back!',
        LESSONS: 'Lessons',
        QUIZZES: 'Quizzes'
      },
      LESSON: {
        CONTENT: 'COURSE CONTENT',
        RETURN: 'Return to Catalog',
        MODULE: 'LESSON MODULE',
        COMPLETE_RETURN: 'Complete & Return'
      },
      DASHBOARD: {
        WELCOME: 'Welcome back',
        STREAK: 'Your learning journey is soaring. You\'ve been active for {{days}} days straight!',
        IN_PROGRESS: 'In Progress',
        COMPLETED: 'Completed',
        BADGES: 'Badges',
        VIEW_ALL: 'View all',
        RESUME: 'Resume Lesson',
        CERTIFICATES: 'Completed Courses',
        CERT_DESC: 'Your certificates will appear here',
        HOURS: 'Total Learning Time',
        LESSONS_DONE: 'Lessons Completed',
        POINTS: 'Skill Points'
      },
      AUTH: {
        LOGIN_TITLE: 'Login to your account',
        SIGNUP_TITLE: 'Create your account',
        EMAIL: 'Email Address',
        PASSWORD: 'Password',
        LOGIN_BTN: 'Log In',
        SIGNUP_BTN: 'Sign Up',
        NO_ACCOUNT: 'Don\'t have an account?',
        HAVE_ACCOUNT: 'Already have an account?'
      },
      FOOTER: {
        DESC: 'The future of technical education, designed for clarity and built for speed.',
        PLATFORM: 'Platform',
        SUPPORT: 'Support',
        COMPANY: 'Company',
        RIGHTS: 'All rights reserved.'
      }
    },
    fr: {
      NAV: {
        HOME: 'Accueil',
        COURSES: 'Cours',
        MY_COURSES: 'Mes Cours',
        TRY_IT: 'Essayer',
        PROFILE: 'Mon Profil',
        LOGOUT: 'Déconnexion',
        LOGIN: 'Connexion',
        SIGNUP: 'Commencer'
      },
      HOME: {
        HERO_TITLE: 'Maîtrisez les Compétences du Futur',
        HERO_SUBTITLE: "Rejoignez la plateforme d'apprentissage la plus avancée au monde pour les développeurs.",
        SEARCH_PLACEHOLDER: 'Que voulez-vous apprendre ?',
        SEARCH_BTN: 'Rechercher'
      },
      TRY_IT: {
        TITLE: 'Bac à Sable Interactif',
        SUBTITLE: 'Essayez HTML, CSS et JavaScript instantanément.',
        DESC: "Utilisez l'éditeur en direct ci-dessous pour expérimenter avec le code et prévisualiser votre résultat immédiatement.",
        RUN: 'Exécuter'
      },
      CATALOG: {
        TITLE: 'Maîtrisez les compétences du futur.',
        SUBTITLE: 'Explorez plus de 1 000 cours techniques conçus par des experts du secteur.',
        SEARCH: 'Rechercher des cours',
        CATEGORY: 'Catégorie',
        LEVEL: 'Niveau',
        DURATION: 'Durée',
        TRENDING: 'Cours Tendances',
        VIEW_ALL: 'Voir toute la documentation',
        EMPTY: 'Aucun cours ne correspond à vos filtres',
        EMPTY_DESC: 'Essayez un autre mot-clé, une autre catégorie ou un autre niveau.'
      },
      COURSE: {
        SYLLABUS: 'Programme du Cours',
        SUBTITLE: 'Un chemin étape par étape vers la maîtrise',
        FREE_PREVIEW: 'Aperçu Gratuit',
        LOCKED: 'Verrouillé',
        WATCH_PREVIEW: 'Voir l\'aperçu',
        ENROLL: 'S\'inscrire au Cours',
        RESUME: 'Reprendre l\'Apprentissage',
        COMPLETE: 'Terminé',
        JOIN_FREE: 'Rejoindre Gratuitement',
        SIGN_IN_ACCESS: 'Connectez-vous pour accéder',
        READY_START: 'Prêt à commencer ?',
        WELCOME_BACK: 'Bon retour !',
        LESSONS: 'Leçons',
        QUIZZES: 'Quiz'
      },
      LESSON: {
        CONTENT: 'CONTENU DU COURS',
        RETURN: 'Retour au Catalogue',
        MODULE: 'MODULE DE LEÇON',
        COMPLETE_RETURN: 'Terminer & Retourner'
      },
      DASHBOARD: {
        WELCOME: 'Bon retour',
        STREAK: 'Votre parcours d\'apprentissage progresse. Vous avez été actif pendant {{days}} jours consécutifs !',
        IN_PROGRESS: 'En cours',
        COMPLETED: 'Terminé',
        BADGES: 'Badges',
        VIEW_ALL: 'Voir tout',
        RESUME: 'Reprendre la Leçon',
        CERTIFICATES: 'Cours Terminés',
        CERT_DESC: 'Vos certificats apparaîtront ici',
        HOURS: 'Temps d\'Apprentissage Total',
        LESSONS_DONE: 'Leçons Terminées',
        POINTS: 'Points de Compétence'
      },
      AUTH: {
        LOGIN_TITLE: 'Connectez-vous à votre compte',
        SIGNUP_TITLE: 'Créez votre compte',
        EMAIL: 'Adresse e-mail',
        PASSWORD: 'Mot de passe',
        LOGIN_BTN: 'Se connecter',
        SIGNUP_BTN: 'S\'inscrire',
        NO_ACCOUNT: 'Vous n\'avez pas de compte ?',
        HAVE_ACCOUNT: 'Vous avez déjà un compte ?'
      },
      FOOTER: {
        DESC: 'L\'avenir de l\'éducation technique, conçu pour la clarté et construit pour la vitesse.',
        PLATFORM: 'Plateforme',
        SUPPORT: 'Support',
        COMPANY: 'Entreprise',
        RIGHTS: 'Tous droits réservés.'
      }
    }
  };

  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);

  
    if (this.isBrowser) {
      const storedLang = localStorage.getItem('lang') as Language;
      if (storedLang === 'en' || storedLang === 'fr') {
        this.currentLang.set(storedLang);
      }
    }

    effect(() => {
      if (this.isBrowser) {
        localStorage.setItem('lang', this.currentLang());
      }
    });
  }

  setLanguage(lang: Language) {
    this.currentLang.set(lang);
  }

  translate(key: string): string {
    const keys = key.split('.');
    let value = this.translations[this.currentLang()];
    for (const k of keys) {
      if (value) value = value[k];
    }
    return value || key;
  }
}