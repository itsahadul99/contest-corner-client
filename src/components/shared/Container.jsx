/* eslint-disable react/prop-types */
const Container = ({ children, className = '' }) => {
  return (
    <div className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-10 ${className}`}>
      {children}
    </div>
  )
}

export default Container
