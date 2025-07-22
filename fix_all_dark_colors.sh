#!/bin/bash

echo "Fixing ALL dark color references to #333132..."

# Replace all gray background colors
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) -exec sed -i 's/bg-gray-[0-9][0-9][0-9]/bg-wasper-dark/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) -exec sed -i 's/bg-gray-[0-9][0-9]/bg-wasper-dark/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) -exec sed -i 's/bg-slate-[0-9][0-9][0-9]/bg-wasper-dark/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) -exec sed -i 's/bg-slate-[0-9][0-9]/bg-wasper-dark/g' {} \;

# Replace gray text colors
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) -exec sed -i 's/text-gray-[4-9][0-9][0-9]/text-white/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) -exec sed -i 's/text-slate-[4-9][0-9][0-9]/text-white/g' {} \;

# Replace gray border colors
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) -exec sed -i 's/border-gray-[0-9][0-9][0-9]/border-wasper-dark/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) -exec sed -i 's/border-slate-[0-9][0-9][0-9]/border-wasper-dark/g' {} \;

# Replace specific gradient references
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) -exec sed -i 's/to-gray-[0-9][0-9][0-9]/to-wasper-dark/g' {} \;
find client/src -type f \( -name "*.tsx" -o -name "*.ts" \) -exec sed -i 's/from-gray-[0-9][0-9][0-9]/from-wasper-dark/g' {} \;

echo "All dark color references have been updated to use wasper-dark (#333132)"