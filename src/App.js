import { useEffect, useState } from "react";
import "./index.css";
import "./App.css";

export default function App() {

  // все useState, загрузка из локального хранилища
  const parsed = JSON.parse(localStorage.getItem("operation") || "[]");
  const [operations, setOperations] = useState(parsed);
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("income");
  const [category, setCategory] = useState("");
  const [razdel, setRazdel] = useState("");
  const [showAccept, setShowAccept] = useState(false);

  //ВСЁ СОХРАНЕНИЕ В ЛОКАЛЬНОЕ ХРАНИЛИЩЕ
  useEffect(() => localStorage.setItem("operation", JSON.stringify(operations)), [operations]);

  //ФУНКЦИЯ-ОБРАБОТЧИК ОТПРАВКИ ФОРМЫ(ДОБАВЛЕНИЯ ОПЕРАЦИИ)
  function handler(e) {
    e.preventDefault();

    //ПРОВЕРКА ПРАВИЛЬНОСТИ ЗАПОЛНЕНИЯ ФОРМЫ
    if (!amount || Number(amount) <= 0 || !category) {
      alert("неверное заполнение");
      return;
    }

    //ЗАПОЛНЕНИЕ НОВОЙ ОПЕРАЦИИ
    const newOperation = {
      id: Date.now(),

      type: type, //ДОХОД-РАСХОД
      amount: Number(amount), //СКОЛЬКО В РУБЛЯХ
      category: category,  //НА ЧТО/ОТКУДА
      razdel: razdel
    }

    //ОБНОВЛЕНИЕ МАССИВА ОПЕРАЦИЙ
    setOperations([...operations, newOperation]);
    setAmount("");
    setCategory("");
    setRazdel("");
  }

  //УДАЛЕНИЕ ОДНОЙ ОПЕРАЦИИ
  function deleteOperation(id) {
    setOperations(operations.filter((op) => op.id !== id));
  }

  const totalIncome = operations.filter(op => op.type === "income"); //МАССИВ ДОХОДОВ
  const totalExpense = operations.filter(op => op.type === "expense"); //МАССИВ РАСХОДОВ
  const income = operations.filter(op => op.type === "income").reduce((accum, elem) => accum + elem.amount, 0); //СУММА ДОХОДОВ
  const expense = operations.filter(op => op.type === "expense").reduce((accum, elem) => accum + elem.amount, 0); //СУММА РАСХОДОВ
  const final = income - expense; //ОСТАТОК

  //СУММА ПО КАЖДОЙ ИЗ КАТЕГОРИИ
  const categoriesSummary = operations.reduce((acc, op) => {
    if (!acc[op.razdel]) {
      acc[op.razdel] = 0;
    }
    acc[op.razdel] += op.amount;
    return acc;
  }, {})

  return (
    <div className="App">
      <h1>Калькулятор бюджета</h1>

      {/* ОСНОВНАЯ ФОРМА ЗАПОЛНЕНИЯ ОПЕРАЦИИ */}
      <div className="container" id="form">
        <form onSubmit={handler}>
          <input type="number" placeholder="сумма"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          ></input>


          <input
            placeholder="оперция"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          ></input>

          <input
            placeholder="категория"
            value={razdel}
            onChange={(e) => setRazdel(e.target.value)}
          ></input>

          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="income">Доход</option>
            <option value="expense">Расход</option>
          </select>


          <button type="submit">Добавить</button>
        </form>
      </div>

      <div className="container" id="operationsContainer">
        <h2>Операции: </h2>
        <div id="deleteButton">
          <button  onClick={() => setShowAccept(true)}>УДАЛИТЬ ВСЕ ОПЕРАЦИИ</button>
        </div>
        {showAccept && (<div id="acception">
          <h3>Вы уверены?</h3>
          <button id="yes" onClick={() => { setOperations([]); setShowAccept(false) }}>да, удалить все оперции</button>
          <button id="no" onClick={() => setShowAccept(false)}>нет, отменить</button>
        </div>)}
        <div id="incomeexpense">
          {/* ДОХОДЫ  */}
          <div className="block" id="income">
            <h3>Доходы: </h3>
            <ul>
              {totalIncome.map((operation) => (<li
                key={operation.id}>
                {operation.amount} ₽ - {operation.category} - {operation.razdel}{" "}
                <button onClick={() => deleteOperation(operation.id)}>удалить</button>
              </li>))}
            </ul>
          </div>

          {/* РАСХОДЫ */}
          <div className="block" id="expense">
            <h3>Расходы:</h3>
            <ul>
              {totalExpense.map((operation) => (<li
                key={operation.id}>
                {operation.amount} ₽ - {operation.category} - {operation.razdel}{" "}
                <button onClick={() => deleteOperation(operation.id)}>удалить</button>
              </li>))}
            </ul>
          </div>
        </div>

        <h3>Остаток денежных средств: <span id="green">{final} рублей</span></h3>
      </div>
      {/* нужен итог по тратам на каждую категорию */}
      <div className="container" id="categories_results">
        <h3>Итоги по категориям</h3>
        <ul>
          {Object.entries(categoriesSummary).map(([categ, sum]) => (<li key={sum}>
            {categ} - {sum} ₽
          </li>))}
        </ul>
      </div>

    </div>
  );
}
