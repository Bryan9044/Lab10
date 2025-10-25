'use client';
import React, { useState, useEffect } from 'react';
import styles from './stylos.css';


export default function Page() {
  const [count, setCount] = useState(0);
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1); // Estos lo tengo para la paginación
  const [limit, setLimit] = useState(6); // igual que este
  const [orden, setOrden] = useState("name:asc"); // Para los nombres
  const [precio, setPrecio] = useState("price:asc"); // Para los precios
  const [formato, setFormato] = useState("json"); // Para el formato
  const [productoTomado, setProductoTomado] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [vacio, setVacio] = useState(false);
  const [Error, setError] = useState(false);
  const [verRawJ, setVerRawJ] = useState(false);
  const [activoModal, setActivoModal] = useState(false);
  const [paginacion, setPaginacion] = useState({ totalPages: 1 });
  const [newItem, setNewItem] = useState({ nombre: "", cantidad: 0, precio: 0 });
  const [nombreEliminar, setNombreEliminar] = useState("");


const fetchProductos = async () => {
  setCargando(true);

  try {
    const res = await fetch(`http://localhost:4000/products?page=${page}&limit=${limit}`, {
      headers: {
        'Authorization': 'ApiKey ggpapa',
        'Accept': `application/${formato}`
      }
    });

    const contentType = res.headers.get("content-type") || ""; // Para debuguear
    console.log("Content-Type recibido:", contentType); // Para debuguear

    if (contentType.includes("application/json")) {
      const data = await res.json();
      setItems(data.data);
      setPaginacion({ totalPages: data.pagination.totalPages });
    } else if (contentType.includes("application/xml")) {
      const text = await res.text();
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(text, "application/xml");

      const productos = Array.from(xmlDoc.getElementsByTagName("product")).map((prod) => ({
        id: prod.getElementsByTagName("id")[0]?.textContent,
        name: prod.getElementsByTagName("name")[0]?.textContent,
        price: parseFloat(prod.getElementsByTagName("price")[0]?.textContent),
        sku: prod.getElementsByTagName("sku")[0]?.textContent,
        stock: parseInt(prod.getElementsByTagName("stock")[0]?.textContent),
        category: prod.getElementsByTagName("category")[0]?.textContent,
        description: prod.getElementsByTagName("description")[0]?.textContent,
      }));

      setItems(productos);
      const totalPages = parseInt(xmlDoc.getElementsByTagName("totalPages")[0]?.textContent || "1");
      setPaginacion({ totalPages });
    }
  } catch (error) {
    setError(true);
    console.error("No se pudieron obtener los productos", error);
  } 
  setCargando(false);
  setError(false);
};


  // Para la prueba
useEffect(() => {
  fetchProductos(); //Para debug
  console.log(`Fetch productos con page: ${page}, limit: ${limit}, formato: ${formato}`);
}, [page, limit, formato]);

// Ordeno los productos con respecto a los selects
// Lo quise hacer de otra forma pero no me salio
  const ordenoProductos = [...items].sort((a, b) => {
    if (orden === "name:asc") {
      return a.name.localeCompare(b.name);
    } 
    
    if(orden === "name:desc") {
      return b.name.localeCompare(a.name);
    }
    
    if(precio === "price:asc") {
      return a.price - b.price;
    } 
    
    if(precio === "price:desc") {
      return b.price - a.price;
    }
  });
    

  // Estos no sé si iban pero eran de lo que hicimos la clase anterior por eso los deje
  const agregaItem = () => {
    if (newItem.nombre.trim() !== "") {
      setItems([...items, newItem]);
      setNewItem({ nombre: "", cantidad: 0, precio: 0 });
    }
  };
  //Este igual
  const eliminarItem = () => {
    if (nombreEliminar.trim() !== "") {
      const nuevaLista = items.filter(
        (item) => item.nombre.toLowerCase() !== nombreEliminar.toLowerCase()
      );
      setItems(nuevaLista);
      setNombreEliminar("");
    }
  };

  return (
    <div >
      <h1>Carrito wuuu</h1>
      <div>
        <select value={formato} onChange={(e) => setFormato(e.target.value)}>
          <option value="json">JSON</option>
          <option value="xml">XML</option>

        </select>
        <select value={limit} onChange={(e) => {setLimit(parseInt(e.target.value)); setPage(1)} }>
          <option value="2">2</option>
          <option value="3">3</option>
          <option value="6">6</option>
          <option value="9">9</option>
          <option value="12">12</option>
          <option value="15">15</option>
          <option value="20">20</option>
        </select>

        <select value={orden} onChange={(e) => setOrden(e.target.value)}>
          <option value="name:asc">name:asc</option>
          <option value="name:desc">name:desc</option>
        </select>
        <select value={precio} onChange={(e) => setPrecio(e.target.value)}>
          <option value="price:asc">price:asc</option>
          <option value="price:desc">price:desc</option>
        </select>


        <input type="text" placeholder="ID del producto"/>
        <input
          type="text"
          value={newItem.nombre}
          onChange={(e) => setNewItem({ ...newItem, nombre: e.target.value })}
        />
        <input
          type="number"
          value={newItem.cantidad}
          onChange={(e) => setNewItem({ ...newItem, cantidad: parseInt(e.target.value) || 0 })}
        />
        <br />
        <input
          type="number"
          value={newItem.precio}
          onChange={(e) => setNewItem({ ...newItem, precio: parseFloat(e.target.value) || 0 })}
        />
        <button onClick={agregaItem}>Agregar</button>

        <h3>Eliminar producto</h3>
        <input
          type="text"
          placeholder="Nombre a eliminar"
          value={nombreEliminar}
          onChange={(e) => setNombreEliminar(e.target.value)}
        />
        <button onClick={eliminarItem}>Eliminar</button>

        <ul>
          { ordenoProductos.map((item, index) => (
            <li key={index} onClick={() => {
              setProductoTomado(item);
              setActivoModal(true);
            }}>
              {item.name} - Precio: {item.price}
            </li>
          ))}
        </ul>
        <div className="paginacion">  
          <button onClick={() => setPage(page-1)}>Anterior</button>
          {Array.from({ length: paginacion.totalPages }, (_, i) => (
            <button key={i} onClick={() => setPage(i + 1)}>
              {i + 1}
            </button>
          ))}
              <button onClick={() => setPage(page + 1)}>Siguiente</button>

        </div>

        <p>Página {page} de {paginacion.totalPages}</p>
        {activoModal && productoTomado && (
          <div className="modal">
            <div className="modalProducto">
              <p>id: {productoTomado.id}</p>
              <p>Sku: {productoTomado.sku}</p>
              <p>Stock: {productoTomado.stock}</p>
              <p>Categoria: {productoTomado.category}</p>
              <p>Description: {productoTomado.description}</p>
              <button onClick={() => setActivoModal(false)}>Cerrar</button>
              <button onClick={() => setVerRawJ(!verRawJ)}>
                {verRawJ ? "Ocultar Raw" : "Ver Raw"}
                
              {verRawJ && productoTomado && (
                <pre>
                  {JSON.stringify(productoTomado, null, 2)}
                </pre>
              )}
              </button>
            </div>
          </div>)
        }
      </div>
    </div>
  );
}
