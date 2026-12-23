import { Container } from 'react-bootstrap';
import { useLanguage } from '../../hooks/useLanguage';
import './About.css';

interface Answer {
  question: string;
  answer: string;
}

const About = () => {
  const { get, t } = useLanguage();

  return (
    <section className="about" id="about" aria-labelledby="about-heading">
      <Container>
        <header className="about-header">
          <h2 id="about-heading">{t('about.title')}</h2>
          <p>{t('about.description')}</p>
        </header>
        <div className="about-answers">
          {get<Answer[]>('about.items', []).map(({ question, answer }) => (
            <div key={question} className="about-answer">
              <h3>{question}</h3>
              <p>{answer}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
};

export default About;
