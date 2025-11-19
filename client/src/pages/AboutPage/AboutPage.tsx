import React from "react";
import { Container, Row, Col, Card } from "react-bootstrap";
import './AboutPage.css';

const AboutPage: React.FC = () => {
  return (
    <Container>
      <h1 className="my-4">Про систему «Особиста Бухгалтерія»</h1>
      <Row>
        <Col md={8}>
          <p>
            «Особиста Бухгалтерія» — наочний та зручний інструмент для ведення
            особистих фінансів: облік витрат і прибутків, планування бюджету,
            контроль депозитів і кредитів, а також спільний сімейний фонд на
            особливі потреби (ремонт, авто, відпустка тощо).
          </p>

          <h2>Можливості</h2>
          <ul>
            <li>
              <strong>Витрати / Прибутки:</strong> швидке додавання,
              категоризація, коментарі, теги.
            </li>
            <li>
              <strong>Статистика та аналітика:</strong> діаграми, топ-категорії,
              динаміка по місяцях, прогноз касового залишку.
            </li>
            <li>
              <strong>Експорт/Імпорт </strong>транзакцій із Excel.
            </li>
            <li>
              <strong>Кілька рахунків:</strong> готівка, картки, депозити.
            </li>
            <li>
              <strong>Спільні накопичення:</strong> один бюджет на кількох
              користувачів з підфондами під цілі (ремонт/авто/відпустка).
            </li>
          </ul>

          <h2>Наша мета</h2>
          <p>
            Допомогти швидко навести лад у фінансах, приймати зважені рішення на
            основі прозорих даних і зручної аналітики — як для однієї людини,
            так і для групи людей.
          </p>

          <h2>Зв’язок</h2>
          <p>
            Питання чи пропозиції? Напишіть нам на{" "}
            <a href="mailto:support@personal-accounting.app">
              support@personal-accounting.app
            </a>
          </p>
        </Col>

        <Col md={4}>
          <Card>
            <div className="image-wrapper">
              <img
                src="about.webp"
                alt="Особиста бухгалтерія"
                className="image"
              />
            </div>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default AboutPage;
