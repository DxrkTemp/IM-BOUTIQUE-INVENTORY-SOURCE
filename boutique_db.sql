SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

CREATE TABLE `customers` (
  `id` varchar(50) NOT NULL,
  `name` varchar(100) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `customers` (`id`, `name`) VALUES
('01', 'Jas'),
('02', 'John'),
('03', 'Christ'),
('04', 'VJ'),
('05', 'Jb'),
('06', 'Jb'),
('07', 'grace'),
('08', 'Van');

CREATE TABLE `products` (
  `id` varchar(50) NOT NULL,
  `name` varchar(100) DEFAULT NULL,
  `price` decimal(10,2) DEFAULT NULL,
  `stock` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `products` (`id`, `name`, `price`, `stock`) VALUES
('01', 'Hoodie', 299.00, 10),
('02', 'Prada', 25000.00, 5),
('03', 'Nike Shoes', 1799.00, 4),
('04', 'Adidas', 1499.00, 7),
('05', 'Dress', 1299.00, 14),
('06', 'Perfume', 799.00, 0),
('07', 'Belt', 25000.00, 6),
('08', 'wallet', 15500.00, 10),
('09', 'Fendi', 13000.00, 4);

CREATE TABLE `sales` (
  `id` int(11) NOT NULL,
  `customer_id` varchar(50) DEFAULT NULL,
  `product_id` varchar(50) DEFAULT NULL,
  `qty` int(11) DEFAULT NULL,
  `total` decimal(10,2) DEFAULT NULL,
  `sale_date` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;


INSERT INTO `sales` (`id`, `customer_id`, `product_id`, `qty`, `total`, `sale_date`) VALUES
(4, '01', '01', 5, 1495.00, '2026-03-10 02:33:29'),
(5, '01', '01', 5, 1495.00, '2026-03-10 02:35:57'),
(6, '02', '02', 10, 14990.00, '2026-03-10 02:51:16'),
(7, '01', '02', 5, 7495.00, '2026-03-10 02:51:32'),
(8, '01', '02', 5, 7495.00, '2026-03-10 02:53:01'),
(9, '03', '05', 1, 1299.00, '2026-03-10 15:09:12'),
(10, '04', '03', 1, 1799.00, '2026-03-11 14:48:50'),
(11, '05', '06', 2, 1598.00, '2026-03-11 15:02:31'),
(12, '06', '07', 1, 25000.00, '2026-03-13 15:04:04'),
(13, '07', '08', 2, 31000.00, '2026-03-13 15:08:48'),
(14, '08', '09', 3, 39000.00, '2026-03-25 14:13:20');

ALTER TABLE `customers`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `products`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `sales`
  ADD PRIMARY KEY (`id`),
  ADD KEY `customer_id` (`customer_id`),
  ADD KEY `product_id` (`product_id`);

ALTER TABLE `sales` MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=15;

ALTER TABLE `sales`
  ADD CONSTRAINT `sales_ibfk_1` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`),
  ADD CONSTRAINT `sales_ibfk_2` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`);
COMMIT;
