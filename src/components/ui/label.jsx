// Adapted from shadcn/ui new-york Label (MIT).
import * as React from 'react';
import { Label as LabelPrimitive } from 'radix-ui';
import { cn } from '@/lib/utils';
const Label=React.forwardRef(({className,...props},ref)=><LabelPrimitive.Root className={cn(className)} ref={ref} {...props}/>);
Label.displayName='Label';
export {Label};
