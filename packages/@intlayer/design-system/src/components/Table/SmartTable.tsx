'use client';

import { useTableAnimation } from '@hooks/useTableAnimation';
import { cn } from '@utils/cn';
import { type FC, useEffect, useRef, useState } from 'react';
import { ExpandCollapse } from '../ExpandCollapse';
import { Modal } from '../Modal';
import { ScrollFade } from '../ScrollFade';
import { ExpandButton } from './ExpandButton';
import type { TableProps } from './Table';
import { Table } from './Table';
import { useTableWidths } from './useTableWidths';

/**
 * Properties for the SmartTable component
 *
 * @interface SmartTableProps
 * @extends {TableProps}
 *
 * @property {boolean} [isRollable] - Whether the table content can be collapsed/expanded using the ExpandCollapse wrapper
 * @property {boolean} [displayModal] - Whether the table should be able to expand into a modal
 */
type SmartTableProps = TableProps & {
  isRollable?: boolean;
  displayModal?: boolean;
};

/**
 * Table component that provides an enhanced table experience with modal expansion and collapsible content
 *
 * The Table component wraps a standard HTML table element with additional functionality:
 * - **Modal Expansion**: Click the diagonal arrow button to view the table in a full-screen modal
 * - **Collapsible Content**: Optionally wrap content in an ExpandCollapse component for space-saving
 * - **Responsive Design**: Handles large tables gracefully with modal overflow
 * - **Sticky Controls**: Table controls remain accessible even when scrolling
 *
 * ## Features
 * - **Modal View**: Full-screen modal for better viewing of large tables
 * - **Expand/Collapse**: Optional collapsible wrapper to save space
 * - **Responsive**: Handles overflow and responsive behavior automatically
 * - **Accessibility**: Maintains proper table semantics and keyboard navigation
 * - **Customizable**: Supports all standard HTML table attributes and styling
 *
 * ## Best Practices
 * - Use semantic HTML table structure (thead, tbody, tfoot)
 * - Provide proper column headers with scope attributes
 * - Use the isRollable prop for large tables that might need space management
 * - Apply consistent styling through the className prop
 * - Consider pagination for very large datasets
 *
 * @param {SmartTableProps} props - The properties for the Table component
 * @returns {JSX.Element} The rendered table with enhanced functionality
 *
 * @example
 * ```tsx
 * // Simple data table
 * <SmartTable>
 *   <thead>
 *     <tr>
 *       <th scope="col">Name</th>
 *       <th scope="col">Email</th>
 *       <th scope="col">Status</th>
 *     </tr>
 *   </thead>
 *   <tbody>
 *     <tr>
 *       <td>John Doe</td>
 *       <td>john@example.com</td>
 *       <td>
 *         <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">
 *           Active
 *         </span>
 *       </td>
 *     </tr>
 *     <tr>
 *       <td>Jane Smith</td>
 *       <td>jane@example.com</td>
 *       <td>
 *         <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs">
 *           Pending
 *         </span>
 *       </td>
 *     </tr>
 *   </tbody>
 * </SmartTable>
 *
 * // Large collapsible table with custom styling
 * <SmartTable
 *   isRollable
 *   className="border border-gray-200 rounded-lg overflow-hidden"
 * >
 *   <thead className="bg-gray-50">
 *     <tr>
 *       <th scope="col" className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">
 *         Product ID
 *       </th>
 *       <th scope="col" className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">
 *         Name
 *       </th>
 *       <th scope="col" className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">
 *         Category
 *       </th>
 *       <th scope="col" className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">
 *         Price
 *       </th>
 *       <th scope="col" className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">
 *         Stock
 *       </th>
 *     </tr>
 *   </thead>
 *   <tbody className="bg-white divide-y divide-gray-200">
 *     {products.map((product) => (
 *       <tr key={product.id} className="hover:bg-gray-50">
 *         <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
 *           #{product.id}
 *         </td>
 *         <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
 *           {product.name}
 *         </td>
 *         <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
 *           {product.category}
 *         </td>
 *         <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
 *           ${product.price.toFixed(2)}
 *         </td>
 *         <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
 *           {product.stock} units
 *         </td>
 *       </tr>
 *     ))}
 *   </tbody>
 * </SmartTable>
 *
 * // Financial data table with formatted numbers
 * <SmartTable className="w-full border-collapse">
 *   <thead>
 *     <tr className="border-b-2 border-gray-300">
 *       <th scope="col" className="text-start py-3 px-4">Quarter</th>
 *       <th scope="col" className="text-end py-3 px-4">Revenue</th>
 *       <th scope="col" className="text-end py-3 px-4">Profit</th>
 *       <th scope="col" className="text-end py-3 px-4">Growth</th>
 *     </tr>
 *   </thead>
 *   <tbody>
 *     <tr className="border-b border-gray-200">
 *       <td className="py-3 px-4 font-medium">Q1 2024</td>
 *       <td className="py-3 px-4 text-end">$2,450,000</td>
 *       <td className="py-3 px-4 text-end text-green-600">$345,000</td>
 *       <td className="py-3 px-4 text-end text-green-600">+12.5%</td>
 *     </tr>
 *     <tr className="border-b border-gray-200">
 *       <td className="py-3 px-4 font-medium">Q2 2024</td>
 *       <td className="py-3 px-4 text-end">$2,780,000</td>
 *       <td className="py-3 px-4 text-end text-green-600">$398,000</td>
 *       <td className="py-3 px-4 text-end text-green-600">+13.5%</td>
 *     </tr>
 *   </tbody>
 * </SmartTable>
 * ```
 *
 * @see {@link ExpandCollapse} - Component used for collapsible table content
 * @see {@link Modal} - Component used for full-screen table view
 * @see {@link Button} - Component used for the modal trigger button
 */
export const SmartTable: FC<SmartTableProps> = ({
  className,
  isRollable = false,
  displayModal,
  isInteractive,
  onClick,
  ...props
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [highlightedRowIndex, setHighlightedRowIndex] = useState<number | null>(
    null
  );

  const tableRef = useRef<HTMLTableElement>(null);
  const modalTableRef = useRef<HTMLTableElement>(null);
  const animatedRef = useTableAnimation();

  useTableWidths(tableRef, modalTableRef, [props.children, isModalOpen]);

  useEffect(() => {
    if (isModalOpen && highlightedRowIndex !== null && modalTableRef.current) {
      const row = modalTableRef.current.rows[highlightedRowIndex];

      if (row) {
        row.scrollIntoView({ behavior: 'smooth', block: 'center' });

        // Not `bg-card`: the modal is itself card-colored, so it would be invisible
        row.classList.add('bg-neutral/20');
        row.style.transition = 'background-color 0.3s ease-in-out';
      }
    }
  }, [isModalOpen, highlightedRowIndex]);

  useEffect(() => {
    if (!isModalOpen) {
      setHighlightedRowIndex(null);
    }
  }, [isModalOpen]);

  const handleTableClick = (e: React.MouseEvent<HTMLTableElement>) => {
    if (displayModal) {
      const target = e.target as HTMLElement;
      const tr = target.closest('tr');

      if (tr?.closest('tbody')) {
        setHighlightedRowIndex(tr.rowIndex);
        setIsModalOpen(true);
      }
    }
    onClick?.(e);
  };

  return (
    <div className="group relative">
      {displayModal && <ExpandButton setIsModalOpen={setIsModalOpen} />}

      <ExpandCollapse
        isRollable={isRollable}
        className="max-w-full overflow-x-auto bg-background text-start"
      >
        <ScrollFade
          ref={animatedRef}
          orientation="horizontal"
          className="relative overflow-y-hidden"
        >
          <Table
            ref={tableRef}
            className={className}
            isInteractive={isInteractive ?? displayModal}
            onClick={handleTableClick}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                handleTableClick(
                  e as unknown as React.MouseEvent<HTMLTableElement>
                );
              }
            }}
            {...props}
          />
        </ScrollFade>
      </ExpandCollapse>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        size="xl"
        hasCloseButton
        isScrollable
      >
        {isModalOpen ? (
          <div className="grid">
            <Table
              ref={modalTableRef}
              className={cn('max-w-full min-w-full text-start', className)}
              isInteractive={isInteractive}
              {...props}
            />
          </div>
        ) : (
          <></>
        )}
      </Modal>
    </div>
  );
};
