#!/bin/bash

# Replace all yellow/gold/amber Tailwind classes with wasper-gold
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) -exec sed -i 's/bg-yellow-[0-9]*/bg-wasper-gold/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) -exec sed -i 's/text-yellow-[0-9]*/text-wasper-gold/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) -exec sed -i 's/border-yellow-[0-9]*/border-wasper-gold/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) -exec sed -i 's/from-yellow-[0-9]*/from-wasper-gold/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) -exec sed -i 's/to-yellow-[0-9]*/to-wasper-gold/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) -exec sed -i 's/hover:bg-yellow-[0-9]*/hover:bg-wasper-gold\/80/g' {} \;

# Replace amber classes
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) -exec sed -i 's/bg-amber-[0-9]*/bg-wasper-gold/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) -exec sed -i 's/text-amber-[0-9]*/text-wasper-gold/g' {} \;

# Replace specific hex colors that might be yellow variants
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) -exec sed -i 's/#[Ff][0-9A-Fa-f][Cc][0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f]/#F5C72E/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) -exec sed -i 's/#[Ee][Ee][Cc][0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f]/#F5C72E/g' {} \;

echo "Color replacement complete"