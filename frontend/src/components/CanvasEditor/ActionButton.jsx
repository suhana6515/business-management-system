export function ActionButton({
  type = "button",
  variant = "bg",
  onClick,
  store,
  color,
  children,
  icon,
  label,
  selectedColor,
  ...rest
}) {
  const variants = {
    bg: {
      width: "30px",
      height: "30px",
      backgroundColor: color,
      border:
        store?.backgroundColor === color
          ? "1px solid #131314"
          : "1px solid #ccc",
      borderRadius: "50%",
    },
    textTemplate: {
      padding: "15px",
      border: "1px solid #ddd",
      borderRadius: "8px",
      background: "#f9f9f9",
      textAlign: "left",
      marginBottom: "10px",
    },
    textIcon: {
      padding: "5px 10px",
      cursor: "pointer",
      background: "white",
      border: "1px solid #ddd",
      borderRadius: "4px",
      fontSize: "14px",
    },
    sidebar: {
      width: "100%",
      padding: "20px",
      marginTop: "25px",
      outline: "none",
      border: "none",
      background: "none",
    },
    shapeIcon: {
      outline: "none",
      border: "none",
      background: "transparent",
      margin: "8px",
    },
    shapeImageIcon: {
      padding: "5px 8px",
      display: "flex",
      alignItems: "center",
      gap: "4px",
      cursor: "pointer",
      background: "#fff",
      border: "1px solid #ccc",
      borderRadius: "5px",
    },
    fontColorIcon: {
      width: "26px",
      height: "26px",
      borderRadius: "50%",
      backgroundColor: color,
      border: selectedColor === color ? "2px solid #333" : "1px solid #ddd",
      cursor: "pointer",
    },
    zoom: {
      padding: "5px 10px",
      cursor: "pointer",
      background: "white",
      border: "1px solid #ddd",
      borderRadius: "4px",
      fontSize: "16px",
    },
  };
  return (
    <button type={type} onClick={onClick} style={variants[variant]} {...rest}>
      {icon}
      {label && (
        <span
          style={{
            display: "block",
            fontSize: "16px",
            marginTop: "10px",
          }}
        >
          {label}
        </span>
      )}
      {children}
    </button>
  );
}
