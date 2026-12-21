<?php

declare(strict_types=1);

namespace App\Repository;

use App\Entity\DailyEntry;
use DateTimeImmutable;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;
use Symfony\Component\Uid\Uuid;

class DailyEntryRepository extends ServiceEntityRepository
{
	public function __construct(ManagerRegistry $registry)
	{
		parent::__construct($registry, DailyEntry::class);
	}

	public function findOneByDate(DateTimeImmutable $date): ?DailyEntry
	{
		return $this->createQueryBuilder('d')
			->where('d.date = :date')
			->setParameter('date', $date)
			->getQuery()
			->getOneOrNullResult()
		;
	}

	public function findHistory(int $limit = 30, int $offset = 0): array
	{
		return $this->createQueryBuilder('d')
			->orderBy('d.date', 'DESC')
			->setMaxResults($limit)
			->setFirstResult($offset)
			->getQuery()
			->getResult()
		;
	}

	public function countByIngredient(Uuid $ingredientId): int
	{
		return (int) $this->createQueryBuilder('d')
			->select('COUNT(d.id)')
			->innerJoin('d.ingredients', 'i')
			->where('i.id = :ingredientId')
			->setParameter('ingredientId', $ingredientId, 'uuid')
			->getQuery()
			->getSingleScalarResult()
		;
	}

	public function countAll(): int
	{
		return (int) $this->createQueryBuilder('d')
			->select('COUNT(d.id)')
			->getQuery()
			->getSingleScalarResult()
		;
	}
}
