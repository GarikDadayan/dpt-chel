import { useState, useRef, DragEvent } from 'react'
import { testConnection, importProducts } from './api'
import { ImportResultItem } from './types'

const SAMPLE_TEMPLATE = JSON.stringify(
  {
    products: [
      {
        name: "Цанговый патрон ISO40 ER20",
        type: "variable",
        regular_price: "1980",
        description: "<p>Цанговый патрон ISO40 ER20 предназначен для надежной фиксации режущего инструмента на станках с ЧПУ. Обеспечивает точную посадку, стабильную работу и удобный подбор длины под задачу.</p>",
        short_description: "",
        categories: [
          { name: "Патроны ISO" }
        ],
        attributes: [
          {
            name: "Длина",
            variation: true,
            options: ["70", "100", "120"]
          }
        ],
        variations: [
          {
            regular_price: "1980",
            attributes: [{ name: "Длина", option: "70" }],
            meta_data: [{ key: "_price_cny", value: "165" }]
          },
          {
            regular_price: "2100",
            attributes: [{ name: "Длина", option: "100" }],
            meta_data: [{ key: "_price_cny", value: "175" }]
          },
          {
            regular_price: "2220",
            attributes: [{ name: "Длина", option: "120" }],
            meta_data: [{ key: "_price_cny", value: "185" }]
          }
        ]
      }
    ],
  },
  null,
  2
)

type Tab = 'editor' | 'upload' | 'results'

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('editor')
  const [jsonText, setJsonText] = useState(SAMPLE_TEMPLATE)
  const [jsonError, setJsonError] = useState('')
  const [results, setResults] = useState<ImportResultItem[]>([])
  const [loading, setLoading] = useState(false)
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'ok' | 'fail'>('idle')
  const [connectionMsg, setConnectionMsg] = useState('')
  const [dragOver, setDragOver] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  function normalizeJson(parsed: any): { products: any[] } {
    // Один товар без обёртки → оборачиваем
    if (parsed.name && parsed.variations) {
      return { products: [parsed] }
    }
    // Массив товаров без обёртки
    if (Array.isArray(parsed)) {
      return { products: parsed }
    }
    // Уже в правильном формате
    if (parsed.products && Array.isArray(parsed.products)) {
      return parsed
    }
    return null as any
  }

  function validateJson(): boolean {
    try {
      const parsed = JSON.parse(jsonText)
      const normalized = normalizeJson(parsed)
      if (!normalized) {
        setJsonError('Неверный формат JSON. Вставьте товар, массив товаров или { "products": [...] }')
        return false
      }
      setJsonError('')
      return true
    } catch (e) {
      setJsonError(`Ошибка JSON: ${(e as Error).message}`)
      return false
    }
  }

  async function handleTestConnection() {
    try {
      setConnectionStatus('idle')
      setConnectionMsg('Проверка...')
      const res = await testConnection()
      if (res.success) {
        setConnectionStatus('ok')
        setConnectionMsg(res.message || 'Подключение успешно')
      } else {
        setConnectionStatus('fail')
        setConnectionMsg(res.message || 'Ошибка подключения')
      }
    } catch (e) {
      setConnectionStatus('fail')
      setConnectionMsg(`Сервер недоступен: ${(e as Error).message}`)
    }
  }

  async function handleImport() {
    if (!validateJson()) return
    const data = normalizeJson(JSON.parse(jsonText))

    setLoading(true)
    setResults([])
    try {
      const res = await importProducts(data)
      const items = Array.isArray(res) ? res : [res]
      setResults(items)
      setActiveTab('results')
    } catch (e) {
      setResults([
        {
          status: 'error',
          name: 'Импорт',
          error: `Ошибка запроса: ${(e as Error).message}`,
        },
      ])
      setActiveTab('results')
    } finally {
      setLoading(false)
    }
  }

  function handleFormat() {
    try {
      const parsed = JSON.parse(jsonText)
      setJsonText(JSON.stringify(parsed, null, 2))
      setJsonError('')
    } catch (e) {
      setJsonError(`Ошибка JSON: ${(e as Error).message}`)
    }
  }

  function loadFile(file: File) {
    if (!file.name.endsWith('.json')) {
      setJsonError('Допустимы только .json файлы')
      return
    }
    const reader = new FileReader()
    reader.onload = (e) => {
      const text = e.target?.result as string
      setJsonText(text)
      setJsonError('')
      setActiveTab('editor')
    }
    reader.readAsText(file)
  }

  function handleFileDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) loadFile(file)
  }

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) loadFile(file)
  }

  const productCount = (() => {
    try {
      const parsed = JSON.parse(jsonText)
      const normalized = normalizeJson(parsed)
      return normalized ? normalized.products.length : 0
    } catch {
      /* ignore */
    }
    return 0
  })()

  return (
    <div className="app">
      <div className="app-header">
        <h1>WooCommerce Product Manager</h1>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          {connectionMsg && (
            <span
              className={`connection-status ${connectionStatus === 'ok' ? 'success' : connectionStatus === 'fail' ? 'error' : ''}`}
            >
              {connectionMsg}
            </span>
          )}
          <button className="btn btn-success" onClick={handleTestConnection}>
            Проверить соединение
          </button>
        </div>
      </div>

      <div className="tabs">
        <button
          className={`tab ${activeTab === 'editor' ? 'active' : ''}`}
          onClick={() => setActiveTab('editor')}
        >
          JSON Редактор
        </button>
        <button
          className={`tab ${activeTab === 'upload' ? 'active' : ''}`}
          onClick={() => setActiveTab('upload')}
        >
          Загрузка файла
        </button>
        <button
          className={`tab ${activeTab === 'results' ? 'active' : ''}`}
          onClick={() => setActiveTab('results')}
        >
          Результаты {results.length > 0 && `(${results.length})`}
        </button>
      </div>

      {activeTab === 'editor' && (
        <div className="section">
          <h2>
            Шаблон товаров{' '}
            {productCount > 0 && (
              <span className="product-count">
                ({productCount} {productCount === 1 ? 'товар' : productCount < 5 ? 'товара' : 'товаров'})
              </span>
            )}
          </h2>
          <textarea
            className="json-editor"
            value={jsonText}
            onChange={(e) => {
              setJsonText(e.target.value)
              setJsonError('')
            }}
            spellCheck={false}
          />
          {jsonError && <div className="json-error">{jsonError}</div>}
          <div className="editor-actions">
            <button
              className="btn btn-primary"
              onClick={handleImport}
              disabled={loading}
            >
              {loading ? 'Импорт...' : 'Импортировать все'}
            </button>
            <button className="btn" style={{ background: '#2a2a4a', color: '#ccc' }} onClick={handleFormat}>
              Форматировать JSON
            </button>
          </div>
        </div>
      )}

      {activeTab === 'upload' && (
        <div className="section">
          <h2>Загрузка JSON файла</h2>
          <div
            className={`upload-zone ${dragOver ? 'drag-over' : ''}`}
            onDragOver={(e) => {
              e.preventDefault()
              setDragOver(true)
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleFileDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <p>Перетащите .json файл сюда</p>
            <p>
              или{' '}
              <span className="upload-label">выберите файл</span>
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleFileSelect}
            />
          </div>
        </div>
      )}

      {activeTab === 'results' && (
        <div className="section">
          <h2>Результаты импорта</h2>
          {loading && <div className="loading">Идёт импорт...</div>}
          {!loading && results.length === 0 && (
            <div className="no-results">
              Нет результатов. Выполните импорт товаров.
            </div>
          )}
          {!loading && results.length > 0 && (
            <div className="results-list">
              {results.map((item, i) => (
                <div
                  key={i}
                  className={`result-item ${item.status === 'success' ? 'success' : 'error'}`}
                >
                  <span className="result-status">
                    {item.status === 'success' ? 'OK' : 'ОШИБКА'}
                  </span>
                  <div className="result-details">
                    <div className="product-name">
                      {item.name || `Товар #${i + 1}`}
                    </div>
                    {item.id && (
                      <div className="product-id">ID: {item.id}</div>
                    )}
                    {(item.error || item.message) && item.status === 'error' && (
                      <div className="error-msg">
                        {item.error || item.message}
                      </div>
                    )}
                    {item.message && item.status === 'success' && (
                      <div className="product-id">{item.message}</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default App
