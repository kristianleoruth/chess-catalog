import './App.css'
import Layout from './components/Layout'
import CatalogPage from './pages/CatalogPage'
import { Route, Routes } from 'react-router'
import BasketPage from './pages/BasketPage'
import ItemDetailPage from './pages/ItemDetailPage'
import NotFoundPage from './pages/NotFoundPage'
import { useEffect, useState } from 'react'

export type Basket = Record<number, number>;
export const MAX_BASKET = 5;

const getNotifData = (basket: Basket) => {
  return {
    total: Object.values(basket).reduce((runningTotal, v) => runningTotal + v, 0),
    amtTitles: Object.keys(basket).length
  }
}

function App() {
  const [basket, setBasket] = useState<Basket>({});
  const [loadedBasket, setLoadedBasket] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadSavedBasket() {
      try {
        const b = await window.electronAPI?.loadBasket();
        if (b && !cancelled) {
          setBasket(b);
          window.electronAPI?.notifyBasket({
            saveOrLoad: "load",
            ...getNotifData(b)
          })
        }
      }
      catch {
        //
      }
      finally {
        if (!cancelled) {
          setLoadedBasket(true)
        }
      }
    }

    loadSavedBasket();
    return () => { cancelled = true; }
  }, [])

  useEffect(() => {
    if (!loadedBasket) {
      return;
    }

    window.electronAPI?.saveBasket(basket).catch(() => {
      //
    });
    
    window.electronAPI?.notifyBasket({
      saveOrLoad: "save",
      ...getNotifData(basket)
    }).catch(() => {
      //
    })

  }, [basket, loadedBasket]);

  function onBasketClear() {
    setBasket({});
  }

  function onBasketAdd(id: number) {
    setBasket((prev) => {
      const q = prev[id] ?? 0;
      if (q >= MAX_BASKET) {
        return prev;
      }
      return {...prev, [id]: q + 1}
    })
  }

  function onBasketRemove(id: number) {
    setBasket((prev) => {
      const q = prev[id] ?? 0;
      if (q === 0) {
        return prev;
      }
      else if (q > 1) {
        return {...prev, [id]: q - 1}
      }
      else {
        const copy = {...prev};
        delete copy[id];
        return copy;
      }
    })
  }

  return (
    <main>
      <Layout />
      <Routes>
        <Route path="/" element={<CatalogPage basket={basket} onBasketAdd={onBasketAdd} onBasketRemove={onBasketRemove} />} />
        <Route path="/basket" element={<BasketPage onBasketClear={onBasketClear} basket={basket} onBasketAdd={onBasketAdd} onBasketRemove={onBasketRemove} />} />
        <Route path="/item/:id" element={<ItemDetailPage basket={basket} onBasketAdd={onBasketAdd} onBasketRemove={onBasketRemove} />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </main>
  )
}

export default App
