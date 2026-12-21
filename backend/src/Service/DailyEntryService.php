<?php

declare(strict_types=1);

namespace App\Service;

use App\Entity\DailyEntry;
use App\Repository\DailyEntryRepository;
use App\Repository\IngredientRepository;
use DateTimeImmutable;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\HttpKernel\Exception\BadRequestHttpException;
use Symfony\Component\HttpKernel\Exception\ConflictHttpException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;
use Symfony\Component\Uid\Uuid;
use Throwable;

class DailyEntryService
{
	public function __construct(
		private DailyEntryRepository $dailyEntryRepository,
		private IngredientRepository $ingredientRepository,
		private EntityManagerInterface $em,
	) {}

	public function create(DateTimeImmutable $date, array $ingredientIds): DailyEntry
	{
		$existing = $this->dailyEntryRepository->findOneByDate($date);

		if ($existing !== null) {
			throw new ConflictHttpException('An entry already exists for this date.');
		}

		$entry = new DailyEntry();
		$entry->setDate($date);

		$this->setIngredients($entry, $ingredientIds);

		$this->em->persist($entry);
		$this->em->flush();

		return $entry;
	}

	public function update(DailyEntry $entry, array $ingredientIds): DailyEntry
	{
		$entry->clearIngredients();
		$this->setIngredients($entry, $ingredientIds);

		$this->em->flush();

		return $entry;
	}

	private function setIngredients(DailyEntry $entry, array $ingredientIds): void
	{
		if (count($ingredientIds) < 1 || count($ingredientIds) > 6) {
			throw new BadRequestHttpException('A daily entry must have between 1 and 6 ingredients.');
		}

		foreach ($ingredientIds as $ingredientId) {
			if (!$ingredientId instanceof Uuid) {
				try {
					$ingredientId = Uuid::fromString($ingredientId);
				} catch (Throwable $e) {
					throw new BadRequestHttpException(
						sprintf('Invalid ingredient id "%s".', (string) $ingredientId)
					);
				}
			}

			$ingredient = $this->ingredientRepository->find($ingredientId);

			if ($ingredient === null) {
				throw new BadRequestHttpException(
					sprintf('Ingredient with id "%s" not found.', $ingredientId->toString())
				);
			}

			$entry->addIngredient($ingredient);
		}
	}
}
