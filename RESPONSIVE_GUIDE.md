# Making DynaCare UI Responsive

I've created a responsive utility hook at `src/hooks/useResponsive.ts` that provides:

## Features:
- **Device Detection**: Automatically detects tablets (width >= 600dp) and small phones (width < 360dp)
- **Scaling Functions**: `scale()` and `moderateScale()` for proportional sizing
- **Responsive Values**: Pre-configured font sizes, padding, and grid columns

## Usage in Screens:

```typescript
import { useResponsive, getFontSizes, getResponsivePadding } from '../hooks/useResponsive';

const MyScreen = () => {
    const { isTablet, screenWidth, moderateScale } = useResponsive();
    const fonts = getFontSizes(isTablet);
    const padding = getResponsivePadding(isTablet);

    return (
        <View style={{ padding: padding.horizontal }}>
            <Text style={{ fontSize: fonts.large }}>
                Responsive Text
            </Text>
        </View>
    );
};
```

## Responsive Breakpoints:
- **Mobile**: < 600dp width
- **Tablet Portrait**: >= 600dp width
- **Tablet Landscape**: >= 768dp width  
- **Large Tablet**: >= 1024dp width

## Font Sizes:
| Size | Mobile | Tablet |
|------|--------|--------|
| tiny | 10 | 11 |
| small | 12 | 13 |
| regular | 14 | 15 |
| medium | 16 | 17 |
| large | 18 | 20 |
| xlarge | 24 | 26 |
| xxlarge | 28 | 32 |

## Padding:
- **Mobile**: horizontal: 16, vertical: 16
- **Tablet**: horizontal: 32, vertical: 24

## Grid Columns:
- **Mobile**: 2 columns
- **Tablet Portrait**: 2 columns
- **Tablet Landscape**: 3 columns
- **Large Tablet**: 4 columns

## Implementation Status:

✅ **HomeScreen**: Partially implemented with responsive hooks
- Stats grid adapts to device size
- Font sizes scale appropriately
- Padding adjusts for tablets

🔄 **To Complete**:
For full responsiveness across all screens, apply the same pattern:

1. Import the hooks
2. Get responsive values
3. Use dynamic styles instead of fixed values
4. Test on both mobile and tablet devices

## Example: Making a Card Responsive

```typescript
const { isTablet, screenWidth } = useResponsive();
const fonts = getFontSizes(isTablet);
const padding = getResponsivePadding(isTablet);

const cardWidth = isTablet 
    ? (screenWidth - padding.horizontal * 2 - 24) / 3  // 3 columns on tablet
    : (screenWidth - padding.horizontal * 2 - 12) / 2; // 2 columns on mobile

<View style={{
    width: cardWidth,
    padding: isTablet ? 20 : 16,
    margin: isTablet ? 12 : 8
}}>
    <Text style={{ fontSize: fonts.medium }}>Card Content</Text>
</View>
```

## Testing:
- Test on devices with different screen sizes
- Use React Native Debugger to toggle device dimensions
- Verify layouts work in both portrait and landscape orientations
