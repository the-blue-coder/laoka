<?php

declare(strict_types=1);

namespace App\Repository;

use App\Entity\Ingredient;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;
use Symfony\Component\Uid\Uuid;

class IngredientRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Ingredient::class);
    }

    public function findByNameCaseInsensitive(string $name, ?Uuid $excludeId = null): ?Ingredient
    {
        $qb = $this->createQueryBuilder('i')
            ->where('LOWER(i.name) = LOWER(:name)')
            ->setParameter('name', $name)
        ;

        if ($excludeId !== null) {
            $qb->andWhere('i.id != :excludeId')
                ->setParameter('excludeId', $excludeId, 'uuid')
            ;
        }

        return $qb->getQuery()->getOneOrNullResult();
    }
}
