import { Link } from 'react-router-dom'

// En las páginas que se abren sin iniciar sesión: el documento lleva datos
// personales de quien cobra, así que se descarga desde /mis-pagos
const DocumentLink = ({ invoice, className = '' }) =>
  invoice.document ? (
    <p className={`text-[15px] text-vibranium-300 ${className}`}>
      <Link to="/mis-pagos" className="text-link">
        Descargar cuenta de cobro
      </Link>
      . Te pedimos entrar con Google.
    </p>
  ) : null

export default DocumentLink
