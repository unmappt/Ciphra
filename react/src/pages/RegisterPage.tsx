import '../components/css/MainContainer.css'
import RegisterForm from '../components/features/RegisterForm.tsx';
import AnimatedPage from '../components/motion/AnimatedPage.tsx'; 

import AuthHeader from '../components/layout/AuthLayout.tsx';
import { useLanguage } from '../components/context/LanguageContext.tsx';

function RegisterPage() {
  const { t } = useLanguage();
  return (
    <AnimatedPage>
      <div className='mainContainer'>
        <AuthHeader 
          text={t.auth.hasAccount}
          buttonLabel={t.auth.signIn}
          navigateTo="/login" 
        />
      <RegisterForm></RegisterForm>
      </div>
    </AnimatedPage>
  )
}

export default RegisterPage