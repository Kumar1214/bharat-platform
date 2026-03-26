import React from 'react';

const Icon = ({ name, size, color, style, ...props }) => {
    return (
        <span
            style={{
                ...style,
                fontFamily: 'MaterialIcons, FontAwesome, serif', // Fallback
                fontSize: size,
                color: color,
                display: 'inline-block'
            }}
            {...props}
            data-icon-name={name}
        >
            {/* 
        Ideally we would render the actual icon here, but for now we mock it 
        to prevent the build crash. In a real setup we might use 'lucide-react' 
        or map these to web-font classes.
      */}
        </span>
    );
};

// Some libraries import these specifically
export const createIconSet = () => Icon;
export const createIconSetFromFontello = () => Icon;
export const createIconSetFromIcoMoon = () => Icon;

// Default export for "import Icon from 'react-native-vector-icons/MaterialIcons'"
export default Icon;
