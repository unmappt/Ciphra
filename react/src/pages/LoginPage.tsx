import '../components/css/MainContainer.css'
import AuthHeader from '../components/layout/AuthLayout.tsx';
import Form from '../components/features/Form.tsx';

import AnimatedPage from '../components/motion/AnimatedPage.tsx';
import { useLanguage } from '../components/context/LanguageContext.tsx';

function LoginPage() {
  const { t } = useLanguage();
  return (
    <AnimatedPage>
        <div className='mainContainer'>
        <AuthHeader 
            text={t.auth.noAccount}
            buttonLabel={t.auth.signUp}
            navigateTo="/register"
        />
        <Form></Form>
        </div>
    </AnimatedPage>
  )
}

export default LoginPage