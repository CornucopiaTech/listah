import {
  createTheme,
  responsiveFontSizes,
} from "@mui/material/styles";
import { lightPalette } from "@/system/theme/palette";
import { typography } from "@/system/tokens/typography";
import { components } from "@/system/theme/components";


const theme = responsiveFontSizes(createTheme(
  {
    cssVariables: true,
    breakpoints: {
      values: {
        xs: 0,
        sm: 600,
        md: 900,
        lg: 1200,
        xl: 1536,
      },
    },
    // @ts-ignore
    palette: lightPalette,
    // @ts-ignore
    typography,
    shape: {
      // "borderRadius": 1
      borderRadius: 10,
    },
    // @ts-ignore
    components,
  }
));


export default theme;
export type AppTheme = typeof theme;
