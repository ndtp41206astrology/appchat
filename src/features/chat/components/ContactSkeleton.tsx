import React from 'react';

export const ContactSkeleton: React.FC = () => {
    return (
        <div className="space-y-3 p-3"> {[1,2,3,4,5].map((_, item) => (
            <div key={item} className="flex items-center gap-3 p-3 animate-pulse">
                <div className="w-12 h-12 rounded-full bg-gray-200 rounded-full shrink-0" />
                <div className="flex-1 space-y-2">
                    <div className="h-3 bg-gray-200 rounded w-1/2" />
                    <div className="h-3 bg-gray-200 rounded w-3/4" />
                </div>
            </div>
        ))} 
        </div>
    )
}
;