export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div>
          <div className="footer__logo">ATELIER</div>
          <p className="footer__text">
            Женская одежда с вниманием к деталям. Отправка по всей России и СНГ.
          </p>
        </div>
        <div>
          <h4>Контакты</h4>
          <p>+7 (900) 000-00-00</p>
          <p>hello@atelier.shop</p>
          <p>Москва, ул. Примерная, 1</p>
        </div>
        <div>
          <h4>Информация</h4>
          <p>Доставка и оплата</p>
          <p>Возврат</p>
          <p>Политика конфиденциальности</p>
        </div>
      </div>
      <div className="footer__bottom container">
        © {new Date().getFullYear()} ATELIER. Все права защищены.
      </div>
    </footer>
  )
}
