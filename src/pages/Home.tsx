import { IonContent, IonPage } from '@ionic/react';
import BirthdayCake from '../components/BirthdayCake';
import './Home.css';

const Home: React.FC = () => {
  return (
    <IonPage>
      <IonContent fullscreen scrollY={false}>
        <BirthdayCake />
      </IonContent>
    </IonPage>
  );
};

export default Home;
